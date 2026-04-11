import { useJsApiLoader, GoogleMap, Marker, Circle } from '@react-google-maps/api';
import { GOOGLE_MAPS_API_KEY } from '../firebase';
import { motion } from 'framer-motion';

const libraries = ['places'];

const mapContainerStyle = { 
  width: '100%', 
  height: '100%', 
  borderRadius: '16px' 
};

// Reusable component specifically for projecting potholes and 500m dynamic rings
export default function PotholeMap({ center, potholes }) {
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: GOOGLE_MAPS_API_KEY,
    libraries
  });

  if (!isLoaded) {
    return (
      <div style={{ height: 400, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.2)', borderRadius: '16px' }}>
        <p style={{ color: 'var(--text-muted)' }}>Loading Google Maps...</p>
      </div>
    );
  }

  // RED ZONE LOGIC Styling Mapper
  const getZoneOptions = (status) => {
    let color = '#10b981'; // safe -> green
    if (status === 'danger') color = '#ef4444'; // danger -> red
    else if (status === 'moderate') color = '#f59e0b'; // moderate -> yellow

    return {
      strokeColor: color,
      strokeOpacity: 0.8,
      strokeWeight: 2,
      fillColor: color,
      fillOpacity: 0.2,
      clickable: false,
      draggable: false,
      editable: false,
      visible: true,
      radius: 500, // 500 meters
      zIndex: status === 'danger' ? 30 : (status === 'moderate' ? 20 : 10)
    };
  };

  return (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} style={{ width: '100%', height: '400px', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', overflow: 'hidden' }}>
      <GoogleMap mapContainerStyle={mapContainerStyle} center={center} zoom={14} options={{ disableDefaultUI: true }}>
        {/* User Search Center Marker */}
        <Marker position={center} icon={{ url: 'http://maps.google.com/mapfiles/ms/icons/blue-dot.png' }} zIndex={50} />

        {/* Pothole Reports Loop */}
        {potholes.map(pothole => {
            const pos = { lat: pothole.lat, lng: pothole.lng };
            return (
               <div key={pothole.id}>
                  {/* Part 7: Marker Placement */}
                  <Marker position={pos} label={{ text: '⚠️', fontSize: '16px' }} zIndex={100} />
                  
                  {/* Part 8 & 9: Draw Area Circle natively mapped to condition */}
                  <Circle center={pos} options={getZoneOptions(pothole.area_status)} />
               </div>
            );
        })}
      </GoogleMap>
    </motion.div>
  );
}
