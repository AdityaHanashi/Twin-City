import os
import shutil
import cv2
import math
from datetime import datetime
from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from ultralytics import YOLO

app = FastAPI()

# Allow CORS for the React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory storage for detected potholes
pothole_reports = []

def is_nearby(lat1, lng1, lat2, lng2):
    # Haversine formula to check if distance is <= 500 meters
    R = 6371000 # Radius of Earth in meters
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lng2 - lng1)
    
    a = math.sin(delta_phi / 2.0) ** 2 + math.cos(phi1) * math.cos(phi2) * (math.sin(delta_lambda / 2.0) ** 2)
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    distance = R * c
    return distance <= 500

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
UPLOAD_FOLDER = os.path.join(BASE_DIR, "uploads")
MODEL_PATH = os.path.join(BASE_DIR, "models", "bestn2.pt")

# Ensure upload directory exists
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# Mount uploads folder using absolute path
app.mount("/uploads", StaticFiles(directory=UPLOAD_FOLDER), name="uploads")

# Load the model once
print("Loading YOLO Model...")
try:
    model = YOLO(MODEL_PATH)
except Exception as e:
    print(f"Error loading model: {e}")
    model = None

@app.post("/detect-pothole")
async def detect_pothole(
    file: UploadFile = File(...),
    lat: float = Form(...),
    lng: float = Form(...)
):
    if not model:
        return {"error": "Model not loaded"}

    # Save uploaded file
    file_path = os.path.join(UPLOAD_FOLDER, file.filename)
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    image_url = f"http://127.0.0.1:8000/uploads/{file.filename}"

    file_extension = file.filename.split('.')[-1].lower()
    is_video = file_extension in ['mp4', 'avi', 'mov', 'mkv']

    potholes = []
    unique_track_ids = set()

    if not is_video:
        # Evaluate standard image
        results = model(file_path)
        for r in results:
            for box in r.boxes:
                conf = float(box.conf[0])
                # x1, y1, x2, y2 from the tensor
                x1, y1, x2, y2 = box.xyxy[0]
                width = float(x2 - x1)
                height = float(y2 - y1)
                # Compute radius and convert from pixels to approx cm equivalent for logic
                # (Simple linear mock scale: 1 pixel ~ 0.5 cm for arbitrary scale as requested)
                radius = (width + height) / 4
                cm_size = radius * 0.5

                size_cat = "small"
                if cm_size > 40:
                    size_cat = "large"
                elif cm_size >= 20:
                    size_cat = "medium"

                # Confidence check
                if size_cat == "small" and conf <= 0.65: continue
                if size_cat == "medium" and conf <= 0.60: continue
                if size_cat == "large" and conf <= 0.50: continue

                potholes.append({'size': size_cat, 'conf': conf})

    else:
        # Video Processing
        cap = cv2.VideoCapture(file_path)
        while cap.isOpened():
            ret, frame = cap.read()
            if not ret: break

            # Need persist=True for tracking
            results = model.track(frame, persist=True)
            for r in results:
                if r.boxes.id is not None:
                    # iterate over detected objects
                    for i, box in enumerate(r.boxes):
                        track_id = int(box.id[0]) if box.id is not None else -1
                        if track_id != -1 and track_id not in unique_track_ids:
                            unique_track_ids.add(track_id)
                            conf = float(box.conf[0])
                            x1, y1, x2, y2 = box.xyxy[0]
                            width = float(x2 - x1)
                            height = float(y2 - y1)
                            
                            radius = (width + height) / 4
                            cm_size = radius * 0.5

                            size_cat = "small"
                            if cm_size > 40:
                                size_cat = "large"
                            elif cm_size >= 20:
                                size_cat = "medium"

                            if size_cat == "small" and conf <= 0.65: continue
                            if size_cat == "medium" and conf <= 0.60: continue
                            if size_cat == "large" and conf <= 0.50: continue
                            
                            potholes.append({'size': size_cat, 'conf': conf})
        cap.release()

    # Calculation logic
    pothole_count = len(potholes)
    
    # Severity calculation
    large_count = sum(1 for p in potholes if p['size'] == "large")
    medium_count = sum(1 for p in potholes if p['size'] == "medium")
    
    if large_count > 0:
        severity = "high"
    elif medium_count > 0:
        severity = "moderate"
    else:
        severity = "low"

    # Area Logic (Safe / Moderate / Danger ) based on count/density
    if pothole_count >= 20:
        area_status = "danger"
    elif pothole_count >= 10:
        area_status = "moderate"
    else:
        area_status = "safe"

    # Store in memory database 
    current_time = datetime.now().isoformat()
    data = {
        "type": "pothole",
        "pothole_count": pothole_count,
        "severity": severity,
        "area_status": area_status,
        "lat": lat,
        "lng": lng,
        "timestamp": current_time,
        "file_path": file_path,
        "image_url": image_url
    }
    pothole_reports.append(data)

    return data

@app.get("/nearby-potholes")
async def get_nearby_potholes(lat: float, lng: float):
    # Filter stored reports within 500m
    nearby = [r for r in pothole_reports if is_nearby(lat, lng, r['lat'], r['lng'])]
    return {"reports": nearby}
