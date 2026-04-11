import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useJsApiLoader, GoogleMap, Marker, Polyline, DirectionsRenderer, StreetViewPanorama } from '@react-google-maps/api';
import { ShieldAlert, Car, MessageCircle, AlertTriangle, CheckCircle, Navigation, XCircle, Search, Send } from 'lucide-react';
import { toast } from 'react-toastify';
import { auth, db, GOOGLE_MAPS_API_KEY } from '../firebase';
import { collection, addDoc, getDocs, query, where } from 'firebase/firestore';
import { sendSMS } from '../utils/twilioHelper';
import LocationPicker from '../components/LocationPicker';

const mapContainerStyle = { width: '100%', height: '400px', borderRadius: '16px' };
const defaultCenter = { lat: 12.9237, lng: 77.4987 }; // RV College override
const libraries = ['places'];

// 10 Dummy cab locations around default center
const generateCabs = (center) => {
  return Array.from({ length: 12 }).map((_, i) => ({
    id: `cab-${i}`,
    lat: center.lat + (Math.random() - 0.5) * 0.015,
    lng: center.lng + (Math.random() - 0.5) * 0.015,
    name: `Driver ${i + 1}`,
    vehicle: `KA 0${i} AB ${1000 + i}`,
    rating: `${(4 + Math.random()).toFixed(1)} ⭐️`,
    phone: `+91 987654321${i}`
  }));
};

export default function WomenSafetyModule() {
  const [activeTab, setActiveTab] = useState('sos'); // sos, tracking, chatbot
  const [userLocation, setUserLocation] = useState(defaultCenter);
  
  // SOS State
  const [sosCountdown, setSosCountdown] = useState(null);
  const [isSOSActive, setIsSOSActive] = useState(false);
  const timerRef = useRef(null);

  // Cabs & Tracking State
  const [roamingCabs, setRoamingCabs] = useState(generateCabs(defaultCenter));
  const [cabDetails, setCabDetails] = useState(null);
  const [cabLocation, setCabLocation] = useState(null);
  const [safeRouteActive, setSafeRouteActive] = useState(false);
  const [journeyEnded, setJourneyEnded] = useState(false);
  const [directionsResponse, setDirectionsResponse] = useState(null);
  const [mapInstance, setMapInstance] = useState(null);
  const [cabPhase, setCabPhase] = useState(0); // 0=none, 1=to_user, 2=to_dest
  
  // Prompt Flows
  const [actionPrompt, setActionPrompt] = useState(null); // 'book', 'route', null
  const [promptData, setPromptData] = useState({ to: null, from: null });
  const [routeEndpoints, setRouteEndpoints] = useState(null);
  
  // Safety Score States
  const [safetyScore, setSafetyScore] = useState(null);
  const [safetyStatus, setSafetyStatus] = useState(null);
  const [safetyReason, setSafetyReason] = useState(null);
  const [lightingData, setLightingData] = useState([]);
  const [evalTime, setEvalTime] = useState(null);
  
  const { isLoaded } = useJsApiLoader({ id: 'google-map-script', googleMapsApiKey: GOOGLE_MAPS_API_KEY, libraries });

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        pos => {
          // Desktop IP geolocation often returns center of Bangalore with huge inaccuracies causing Majestic bugs.
          if (pos.coords.accuracy < 2000) {
             const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
             setUserLocation(loc);
             setRoamingCabs(generateCabs(loc));
          } else {
             console.log("Desktop Geolocation too inaccurate. Bound to RV College override.");
          }
        },
        err => console.log('Location error:', err),
        { enableHighAccuracy: true }
      );
    }
  }, []);

  // Roaming Cabs Animation
  useEffect(() => {
    const id = setInterval(() => {
      setRoamingCabs(cabs => cabs.map(cab => ({
        ...cab,
        lat: cab.lat + (Math.random() - 0.5) * 0.001,
        lng: cab.lng + (Math.random() - 0.5) * 0.001
      })));
    }, 2000);
    return () => clearInterval(id);
  }, []);

  const saveSafetyLog = async (action, location) => {
    try {
      if (!auth.currentUser) return;
      await addDoc(collection(db, 'safety_logs'), {
        userId: auth.currentUser.uid,
        action,
        location,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error("Error saving log", error);
    }
  };

  const getGuardians = async () => {
    if (!auth.currentUser) return [];
    try {
      const q = query(collection(db, 'guardians'), where('userId', '==', auth.currentUser.uid));
      const snap = await getDocs(q);
      const data = [];
      snap.forEach(doc => data.push(doc.data()));
      return data;
    } catch (e) {
      return [];
    }
  };

  const getDistance = (p1, p2) => Math.sqrt(Math.pow(p1.lat - p2.lat, 2) + Math.pow(p1.lng - p2.lng, 2));

  const findNearestPoliceStation = (location) => {
    return new Promise((resolve) => {
      if (!mapInstance || !window.google) return resolve({ lat: location.lat + 0.02, lng: location.lng + 0.02, address: 'Emergency Safe Zone (Fallback)' });
      const service = new window.google.maps.places.PlacesService(mapInstance);
      service.nearbySearch(
        { location, radius: 5000, type: ['police'] },
        (results, status) => {
          if (status === window.google.maps.places.PlacesServiceStatus.OK && results.length > 0) {
            resolve({
              lat: results[0].geometry.location.lat(),
              lng: results[0].geometry.location.lng(),
              address: results[0].name
            });
          } else {
            resolve({ lat: location.lat + 0.02, lng: location.lng + 0.02, address: 'Emergency Safe Zone' });
          }
        }
      );
    });
  };

  const calculateBrightness = (lat, lng) => {
    // Simulated brightness scaled between 10 and 50
    const val = 10 + (Math.sin(lat * 1000) + Math.cos(lng * 1000) + 1) * 20;
    return Math.max(10, Math.min(50, val));
  };

  const evaluateRouteSafety = async (path) => {
    // Sample points along the overview path
    const stride = Math.max(1, Math.floor(path.length / 20));
    const sampledPoints = path.filter((_, i) => i % stride === 0);
    
    const pointsData = sampledPoints.map(p => {
      const lat = p.lat();
      const lng = p.lng();
      const b = calculateBrightness(lat, lng);
      
      // Simulate activity/places count (5 to 25)
      const placesSim = 5 + Math.floor(Math.abs(Math.sin(lat * 500) + Math.cos(lng * 500)) * 10);
      
      // Simulate road type diversity
      const roadSim = Math.abs(Math.sin(lat * 2000 + lng * 2000));
      let roadType = 'street';
      if (roadSim > 0.75) roadType = 'highway';
      else if (roadSim > 0.45) roadType = 'main';
      
      return { 
        lat: lat, 
        lng: lng,
        brightness: b, 
        places: placesSim,
        roadType: roadType
      };
    });

    try {
      const response = await fetch('http://localhost:5000/analyze-route', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ points: pointsData })
      });
      const data = await response.json();
      
      setSafetyScore(data.avgSafety);
      setSafetyStatus(data.status);
      setSafetyReason(data.reason);
      setLightingData(pointsData.map(a => a.brightness));
      setEvalTime(data.timestamp);
    } catch (e) {
      console.error("Failed safety analysis API", e);
      // Fallback in case of API failure
      setSafetyScore("Error");
      setSafetyStatus("UNSAFE");
      setSafetyReason("Failed to analyze route safety context.");
    }
  };

  const fetchDirectionsPromise = (origin, destination, alternatives = true) => {
    return new Promise((resolve, reject) => {
      if (!window.google || !mapInstance) return reject('No google object or map instance');
      const directionsService = new window.google.maps.DirectionsService();
      
      const requestWithoutTraffic = {
        origin,
        destination,
        travelMode: window.google.maps.TravelMode.DRIVING,
        provideRouteAlternatives: alternatives
      };

      const requestWithTraffic = {
        ...requestWithoutTraffic,
        drivingOptions: {
          departureTime: new Date(Date.now() + 1000),
          trafficModel: 'pessimistic'
        }
      };

      const attemptRoute = (req, isFallback = false) => {
        directionsService.route(req, (result, status) => {
          if (status === window.google.maps.DirectionsStatus.OK) {
            result.routes.sort((a, b) => {
              const tA = a.legs[0].duration_in_traffic ? a.legs[0].duration_in_traffic.value : a.legs[0].duration.value;
              const tB = b.legs[0].duration_in_traffic ? b.legs[0].duration_in_traffic.value : b.legs[0].duration.value;
              return tA - tB;
            });
            if (result.routes.length > 0) {
               mapInstance.fitBounds(result.routes[0].bounds);
            }
            resolve(result);
          } else if (!isFallback) {
             console.warn("Traffic directions failed, retrying simple routing...");
             attemptRoute(requestWithoutTraffic, true);
          } else {
             console.error("Directions Error:", status);
             reject(status);
          }
        });
      };

      attemptRoute(requestWithTraffic);
    });
  };

  const triggerActualSOS = async () => {
    setSosCountdown(null);
    setIsSOSActive(true);
    setActiveTab('tracking');
    setJourneyEnded(false);
    setActionPrompt(null);
    
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(async (pos) => {
        const liveLoc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserLocation(liveLoc);
        saveSafetyLog('SOS_ACTIVATED', liveLoc);
        
        const guardians = await getGuardians();
        const phonesToAlert = guardians.length > 0 ? guardians.map(g => g.phone) : ['9876543210'];

        for (const phone of phonesToAlert) {
          try {
            await fetch('http://localhost:5000/send-sos', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ phone, lat: liveLoc.lat, lng: liveLoc.lng })
            });
          } catch (e) {
            console.error("SOS Error", e);
          }
        }
        
        toast.error('🚨 SOS Sent to Guardian', { position: "top-center" });
        
        let nearestCab = roamingCabs[0];
        let minDistance = Infinity;
        roamingCabs.forEach(cab => {
           const d = getDistance(cab, liveLoc);
           if (d < minDistance) {
             minDistance = d;
             nearestCab = cab;
           }
        });
        executeBookCab(nearestCab, { isSOS: true }, liveLoc);
      });
    }
  };

  const handleSOSClick = () => {
    if (sosCountdown !== null) {
      clearInterval(timerRef.current);
      setSosCountdown(null);
      toast.info('SOS Cancelled.');
    } else {
      setSosCountdown(5);
      timerRef.current = setInterval(() => {
        setSosCountdown(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            triggerActualSOS();
            return null;
          }
          return prev - 1;
        });
      }, 1000);
    }
  };

  const executeBookCab = async (cab, destinationObj, overrideOrigin = null) => {
    if (!destinationObj) {
      toast.error('Please select a destination first');
      return;
    }
    const userOrigin = overrideOrigin || userLocation;
    
    setCabDetails(cab);
    setCabLocation({ lat: cab.lat, lng: cab.lng });
    setActiveTab('tracking');
    setJourneyEnded(false);
    setActionPrompt(null);
    setPromptData({ from: null, to: null });
    setCabPhase(1); // Routing Cab to User

    saveSafetyLog('CAB_BOOKED', userOrigin);
    
    toast.success(`Assigning nearest driver: ${cab.name}. Routing cab to you...`);

    try {
      // Phase 1: Cab to Origin (No alternatives)
      const dir1 = await fetchDirectionsPromise({ lat: cab.lat, lng: cab.lng }, userOrigin, false);
      setDirectionsResponse(dir1);
      const path1 = dir1.routes[0].overview_path;
      
      let p1 = 0;
      const t1 = setInterval(async () => {
        if (p1 >= path1.length) {
          clearInterval(t1);
          setCabPhase(2);
          toast.success("Cab arrived! Proceeding to destination.");
          
          let actualDest = destinationObj;
          if (destinationObj.isSOS) {
             toast.info("Locating nearest Police Station for secure dropoff...");
             actualDest = await findNearestPoliceStation(userOrigin);
             toast.success(`Routing to: ${actualDest.address}`);
          }
          
          try {
            // Phase 2: Origin+Cab to Destination (With Traffic Alternatives)
            const dir2 = await fetchDirectionsPromise(userOrigin, { lat: actualDest.lat, lng: actualDest.lng }, true);
            setDirectionsResponse(dir2);
            const path2 = dir2.routes[0].overview_path;
            
            // Safety Evaluation for the safest path
            evaluateRouteSafety(path2);
            
            let p2 = 0;
            const t2 = setInterval(() => {
               if (p2 >= path2.length) {
                 clearInterval(t2);
                 setJourneyEnded(true);
               } else {
                 const newLoc = { lat: path2[p2].lat(), lng: path2[p2].lng() };
                 setCabLocation(newLoc);
                 setUserLocation(newLoc); // User moves with cab!
                 p2++;
               }
            }, 500); // Cab driving speed
          } catch(e) {
            toast.error("Could not calculate secure route to destination.");
            setJourneyEnded(true);
          }
        } else {
          setCabLocation({ lat: path1[p1].lat(), lng: path1[p1].lng() });
          p1++;
        }
      }, 500); // Cab approaching speed

    } catch (e) {
       toast.error("Failed to map route to you.");
    }
  };

  const executeSafeRoute = (fromObj, toObj) => {
    if (!fromObj || !toObj) {
      toast.error('Please select both starting point and destination.');
      return;
    }

    setSafeRouteActive(true);
    setActiveTab('tracking');
    setActionPrompt(null);
    setPromptData({ from: null, to: null });
    saveSafetyLog('SAFE_ROUTE_REQUESTED', userLocation);

    setRouteEndpoints({ start: fromObj, end: toObj });
    
    // Dynamically relocate clustered roaming cabs to custom origin
    const dynamicCabs = generateCabs(fromObj);
    setRoamingCabs(dynamicCabs);
    
    // Auto-dispatch nearest cab to custom origin
    let nearestCab = dynamicCabs[0];
    let minDistance = Infinity;
    dynamicCabs.forEach(cab => {
       const d = getDistance(cab, fromObj);
       if (d < minDistance) {
         minDistance = d;
         nearestCab = cab;
       }
    });

    toast.info(`Safe Route unified dispatch: Searching for nearest cab to ${fromObj.address}...`);
    executeBookCab(nearestCab, toObj, fromObj);
  };

  const handleEndJourney = async (isSafe) => {
    await saveSafetyLog(isSafe ? 'MARKED_SAFE' : 'SOS_REACTIVATED', userLocation);
    if (isSafe) {
      setIsSOSActive(false);
      setJourneyEnded(false);
      setCabDetails(null);
      setCabLocation(null);
      setCabPhase(0);
      setSafeRouteActive(false);
      setRouteEndpoints(null);
      toast.success("Glad you are safe! Session closed.");
      setActiveTab('sos');
    } else {
      triggerActualSOS();
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '2rem', color: 'var(--danger-color)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShieldAlert size={32} /> Women Safety Module
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>Emergency response, active tracking, and live assistance.</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '16px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '16px' }}>
        <button onClick={() => setActiveTab('sos')} className={activeTab === 'sos' ? 'glass-button' : 'glass-button-outline'} style={{ flex: 1, borderColor: activeTab==='sos'?'var(--danger-color)':'inherit' }}>🚨 SOS & Emergency</button>
        <button onClick={() => setActiveTab('tracking')} className={activeTab === 'tracking' ? 'glass-button' : 'glass-button-outline'} style={{ flex: 1 }}>📍 Live Tracking</button>
        <button onClick={() => setActiveTab('chatbot')} className={activeTab === 'chatbot' ? 'glass-button' : 'glass-button-outline'} style={{ flex: 1 }}>🤖 Companion Bot</button>
      </div>

      {activeTab === 'sos' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-panel" style={{ padding: '64px 32px', textAlign: 'center' }}>
          <button 
            onClick={handleSOSClick}
            style={{ 
              width: '240px', height: '240px', borderRadius: '50%', background: sosCountdown !== null ? 'linear-gradient(145deg, #10b981, #047857)' : 'linear-gradient(145deg, #ef4444, #991b1b)',
              color: 'white', border: `8px solid ${sosCountdown !== null ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`, fontSize: '2rem', fontWeight: 900,
              cursor: 'pointer', boxShadow: sosCountdown !== null ? '0 0 50px rgba(16, 185, 129, 0.6), inset 0 0 20px rgba(0,0,0,0.5)' : '0 0 50px rgba(239, 68, 68, 0.6), inset 0 0 20px rgba(0,0,0,0.5)',
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '8px',
              margin: '0 auto', transition: 'all 0.3s'
            }}
            onMouseDown={e => e.currentTarget.style.transform = 'scale(0.95)'}
            onMouseUp={e => e.currentTarget.style.transform = 'scale(1)'}
          >
            {sosCountdown !== null ? (
              <>
                <XCircle size={48} />
                <span style={{ fontSize: '3rem' }}>{sosCountdown}</span>
                <span style={{ fontSize: '1rem', fontWeight: 'normal' }}>Click to Cancel</span>
              </>
            ) : (
              <>
                <AlertTriangle size={48} />
                SOS
              </>
            )}
          </button>
          <p style={{ marginTop: '32px', color: 'var(--text-muted)', maxWidth: '500px', margin: '32px auto 0' }}>
             {sosCountdown !== null ? "SOS is triggering in 5 seconds. Press again to cancel." : "Pressing this will give you 5 seconds to cancel before automatically sending SMS and dispatching an emergency cab."}
          </p>
        </motion.div>
      )}

      {activeTab === 'tracking' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '24px' }}>
          <div className="glass-panel" style={{ padding: '16px', position: 'relative' }}>
             {isSOSActive && <div style={{ position: 'absolute', top: 32, left: 32, zIndex: 10, background: 'rgba(239,68,68,0.9)', color: '#fff', padding: '8px 16px', borderRadius: '24px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertTriangle size={18} /> You are being rescued. Cab dispatched.
             </div>}

             {actionPrompt && (
               <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 20, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '16px', backdropFilter: 'blur(4px)', padding: '16px' }}>
                 <div className="glass-panel" style={{ padding: '32px', width: '100%', maxWidth: '500px', maxHeight: '100%', overflowY: 'auto' }}>
                   {actionPrompt === 'book' ? (
                     <>
                       <h3 style={{ margin: '0 0 16px', color: '#fff' }}>Where are you heading?</h3>
                       <div style={{ marginBottom: '16px' }}>
                         <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Destination</label>
                         <LocationPicker onLocationSelect={(loc) => setPromptData(p => ({...p, to: loc}))} />
                       </div>
                       <div style={{ display: 'flex', gap: '8px' }}>
                         <button onClick={() => setActionPrompt(null)} className="glass-button" style={{ flex: 1, padding: '12px' }}>Cancel</button>
                         <button onClick={() => executeBookCab(roamingCabs[0], promptData.to)} className="glass-button" style={{ flex: 1, padding: '12px', background: 'var(--primary-color)' }}>Book Cab</button>
                       </div>
                     </>
                   ) : (
                     <>
                       <h3 style={{ margin: '0 0 16px', color: '#fff' }}>Plan Safe Route</h3>
                       <div style={{ marginBottom: '12px' }}>
                         <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Starting Point</label>
                         <LocationPicker onLocationSelect={(loc) => setPromptData(p => ({...p, from: loc}))} />
                       </div>
                       <div style={{ marginBottom: '16px' }}>
                         <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Destination</label>
                         <LocationPicker onLocationSelect={(loc) => setPromptData(p => ({...p, to: loc}))} />
                       </div>
                       <div style={{ display: 'flex', gap: '8px' }}>
                         <button onClick={() => setActionPrompt(null)} className="glass-button" style={{ flex: 1, padding: '12px' }}>Cancel</button>
                         <button onClick={() => executeSafeRoute(promptData.from, promptData.to)} className="glass-button" style={{ flex: 1, padding: '12px', background: 'var(--success-color)', border: 'none' }}>Find Safest Path</button>
                       </div>
                     </>
                   )}
                 </div>
               </div>
             )}

             {isLoaded ? (
                <>
                  <GoogleMap mapContainerStyle={mapContainerStyle} center={userLocation} zoom={14} options={{ disableDefaultUI: true }} onLoad={map => setMapInstance(map)}>
                    
                    {/* 10 Dummy roaming cabs */}
                    {!cabDetails && roamingCabs.map(cab => (
                       <Marker key={cab.id} position={{ lat: cab.lat, lng: cab.lng }} icon={{ url: 'http://maps.google.com/mapfiles/ms/icons/cabs.png' }} label={{ text: cab.name.substring(7), color: '#ccc', fontSize: '10px' }} />
                    ))}

                    {/* User Marker (Hidden when in cab during Phase 2) */}
                    {cabPhase < 2 && (
                       <Marker position={userLocation} icon={{ url: 'http://maps.google.com/mapfiles/ms/icons/man.png' }} label={{ text: '🧍', fontSize: '20px' }} zIndex={50} />
                    )}

                    {/* Active Cab */}
                    {cabLocation && (
                      <Marker position={cabLocation} icon={{ url: 'http://maps.google.com/mapfiles/ms/icons/yellow-dot.png' }} label={{ text: '🚕', fontSize: '24px' }} zIndex={100} />
                    )}

                    {/* Safe Route Endpoints */}
                    {routeEndpoints && (
                      <>
                        <Marker position={routeEndpoints.start} icon={{ url: 'http://maps.google.com/mapfiles/ms/icons/red-dot.png' }} label={{ text: 'A', color: 'white', fontWeight: 'bold' }} zIndex={20} />
                        <Marker position={routeEndpoints.end} icon={{ url: 'http://maps.google.com/mapfiles/ms/icons/red-dot.png' }} label={{ text: 'B', color: 'white', fontWeight: 'bold' }} zIndex={20} />
                      </>
                    )}

                    {/* Traffic Path Render: Multiple Alternate Routes */}
                    {directionsResponse && directionsResponse.routes.map((route, idx) => (
                      <DirectionsRenderer 
                        key={idx} 
                        directions={directionsResponse} 
                        routeIndex={idx}
                        options={{ 
                          polylineOptions: { 
                            strokeColor: (() => {
                                const zones = JSON.parse(localStorage.getItem('potholeZones') || '[]');
                                let hasDanger = zones.some(z => z.area_status === 'danger');
                                let hasModerate = zones.some(z => z.area_status === 'moderate');
                                
                                // Traffic calculation
                                let trafficFactor = 1;
                                if (route.legs && route.legs[0]) {
                                   const duration = route.legs[0].duration?.value || 1;
                                   const durationTraffic = route.legs[0].duration_in_traffic?.value || duration;
                                   trafficFactor = durationTraffic / duration;
                                }
                                const isHighTraffic = trafficFactor > 1.25;
                                const isModerateTraffic = trafficFactor > 1.1;

                                if (isHighTraffic || hasDanger) return '#ef4444'; // RED (Danger)
                                if (isModerateTraffic || hasModerate) return '#f59e0b'; // YELLOW (Moderate)
                                return '#10b981'; // GREEN (Safe)
                            })(),
                            strokeWeight: idx === 0 ? 6 : 7,
                            zIndex: idx === 0 ? 10 : 50
                          }, 
                          suppressMarkers: true 
                        }} 
                      />
                    ))}
                  </GoogleMap>
                  
                  {/* Safety Score Display */}
                  {safetyScore && (
                    <div style={{ marginTop: '16px', padding: '16px', borderRadius: '12px', background: 'rgba(0,0,0,0.3)', border: `1px solid ${safetyStatus === 'SAFE' ? 'var(--success-color)' : (safetyStatus === 'MODERATE' ? 'var(--warning-color)' : 'var(--danger-color)')}` }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                        <div>
                          <h4 style={{ margin: 0, color: '#fff' }}>Route Safety Analysis</h4>
                          <p style={{ margin: '4px 0 0', fontSize: '0.9rem' }}>Status: <span style={{ color: safetyStatus === 'SAFE' ? '#10b981' : (safetyStatus === 'MODERATE' ? '#f59e0b' : '#ef4444'), fontWeight: 'bold' }}>{safetyStatus}</span></p>
                          {safetyReason && (
                            <p style={{ margin: '4px 0 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                              Reason: {safetyReason}
                            </p>
                          )}
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#fff' }}>{safetyScore}</span>
                          <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>Safety Score</p>
                        </div>
                      </div>
                      
                      {/* Light Intensity Visualization */}
                      <div style={{ position: 'relative', marginBottom: '16px' }}>
                        <p style={{ margin: '0 0 8px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Light Intensity Profile (Start → End)</p>
                        <div style={{ height: '12px', width: '100%', borderRadius: '6px', background: `linear-gradient(to right, ${lightingData.map(b => b > 30 ? '#fef08a' : (b > 15 ? '#f59e0b' : '#1e1b4b')).join(', ')})`, boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.5)' }}></div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                          <span>Dark (Unsafe)</span>
                          <span>Bright (Safe)</span>
                        </div>
                      </div>

                      {/* Real Street View & Satellite Reference */}
                      {routeEndpoints && (
                        <div style={{ display: 'flex', gap: '12px' }}>
                          <div style={{ flex: 1 }}>
                            <p style={{ margin: '0 0 8px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Location Context & Impact</p>
                            <div style={{ width: '100%', height: '140px', borderRadius: '8px', padding: '16px', background: 'rgba(255,255,255,0.8)', border: '1px solid var(--glass-border)', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                              <p style={{ margin: '0 0 8px', fontSize: '0.9rem', color: 'var(--text-main)', fontWeight: 'bold' }}>Nearest Place / Destination:</p>
                              <p style={{ margin: '0 0 16px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>{routeEndpoints.end.address || 'Unknown Location'}</p>
                              
                              <p style={{ margin: '0 0 8px', fontSize: '0.9rem', color: 'var(--text-main)', fontWeight: 'bold' }}>Evaluation Time:</p>
                              <p style={{ margin: 0, fontSize: '0.85rem', color: evalTime ? (evalTime.includes('PM') && parseInt(evalTime.split(':')[0]) >= 10 && parseInt(evalTime.split(':')[0]) !== 12 ? 'var(--danger-color)' : 'var(--text-muted)') : 'var(--text-muted)' }}>
                                {evalTime || 'Currently Evalauting...'} 
                                {evalTime && (evalTime.includes('PM') && parseInt(evalTime.split(':')[0]) >= 10 && parseInt(evalTime.split(':')[0]) !== 12 ? ' (High Risk Hours)' : '')}
                              </p>
                            </div>
                          </div>
                          <div style={{ flex: 1 }}>
                            <p style={{ margin: '0 0 8px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Real Street Light Preview</p>
                            <div style={{ width: '100%', height: '140px', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--glass-border)' }}>
                              <GoogleMap mapContainerStyle={{ width: '100%', height: '100%' }} center={routeEndpoints.start} zoom={14} options={{ disableDefaultUI: true }}>
                                <StreetViewPanorama 
                                  position={routeEndpoints.start} 
                                  visible={true}
                                  options={{ disableDefaultUI: true, showRoadLabels: false }}
                                />
                              </GoogleMap>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </>
              ) : <div style={{ height: 400, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading Map...</div>}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {cabDetails ? (
              <div className="glass-panel" style={{ padding: '24px' }}>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: '0 0 16px', color: 'var(--primary-color)' }}><Car /> Cab Assigned</h3>
                <div style={{ padding: '16px', background: 'rgba(0,0,0,0.2)', borderRadius: '12px' }}>
                  <p><strong>Driver:</strong> {cabDetails.name} ({cabDetails.rating})</p>
                  <p><strong>Vehicle:</strong> {cabDetails.vehicle}</p>
                  <p><strong>Contact:</strong> {cabDetails.phone}</p>
                </div>
              </div>
            ) : (
              <div className="glass-panel" style={{ padding: '24px', textAlign: 'center' }}>
                 <Car size={32} color="var(--text-muted)" style={{ margin: '0 auto 16px' }} />
                 <p style={{ color: 'var(--text-muted)' }}>No active cab booking.</p>
                 <div style={{ marginTop: '16px', display: 'flex', gap: '8px' }}>
                    <button onClick={() => setActionPrompt('book')} className="glass-button" style={{ flex: 1, padding: '8px' }}>Book Cab</button>
                    <button onClick={() => setActionPrompt('route')} className="glass-button" style={{ flex: 1, padding: '8px', border: '1px solid var(--success-color)' }}>Safest Path</button>
                 </div>
              </div>
            )}

            <AnimatePresence>
              {journeyEnded && (
                <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="glass-panel" style={{ padding: '24px', border: '2px solid var(--danger-color)' }}>
                   <h3 style={{ margin: '0 0 16px', textAlign: 'center' }}>Journey Ended</h3>
                   <p style={{ textAlign: 'center', marginBottom: '24px' }}>Are you safe?</p>
                   <div style={{ display: 'flex', gap: '16px' }}>
                     <button onClick={() => handleEndJourney(true)} className="glass-button" style={{ flex: 1, background: 'var(--success-color)', border: 'none', color: '#fff' }}>I am Safe</button>
                     <button onClick={() => handleEndJourney(false)} className="glass-button" style={{ flex: 1, background: 'var(--danger-color)', border: 'none', color: '#fff' }}>Need Help!</button>
                   </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}

      {activeTab === 'chatbot' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-panel" style={{ padding: '24px', height: '500px', display: 'flex', flexDirection: 'column' }}>
           <div style={{ display: 'flex', alignItems: 'center', gap: '12px', borderBottom: '1px solid var(--glass-border)', paddingBottom: '16px', marginBottom: '16px' }}>
             <MessageCircle size={24} color="var(--primary-color)" />
             <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Safety Companion</h2>
           </div>
           
           <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px', paddingRight: '8px' }}>
             <div style={{ background: 'rgba(79, 70, 229, 0.1)', padding: '16px', borderRadius: '16px', alignSelf: 'flex-start', maxWidth: '80%' }}>
               <p style={{ margin: 0, color: 'var(--text-main)' }}>Hi, I am your Safety Companion. I can help dispatch an emergency SOS, book a cab, or find safe routes. Please select an option so I can prompt you for details.</p>
             </div>
           </div>

           <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
             <button onClick={() => handleSOSClick()} style={{ flex: 1, padding: '16px', borderRadius: '12px', border: '1px solid var(--danger-color)', background: 'rgba(239,68,68,0.1)', color: 'var(--danger-color)', fontWeight: 'bold' }}>Emergency</button>
             <button onClick={() => { setActiveTab('tracking'); setActionPrompt('book'); }} style={{ flex: 1, padding: '16px', borderRadius: '12px', border: '1px solid var(--primary-color)', background: 'rgba(79,70,229,0.1)', color: 'var(--primary-color)', fontWeight: 'bold' }}>Book Cab</button>
             <button onClick={() => { setActiveTab('tracking'); setActionPrompt('route'); }} style={{ flex: 1, padding: '16px', borderRadius: '12px', border: '1px solid var(--success-color)', background: 'rgba(16,185,129,0.1)', color: 'var(--success-color)', fontWeight: 'bold' }}>Safest Path</button>
           </div>
        </motion.div>
      )}

    </div>
  );
}
