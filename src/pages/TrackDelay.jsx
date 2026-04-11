import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { MapPin, Clock, AlertTriangle } from 'lucide-react';
import { db, GOOGLE_MAPS_API_KEY } from '../firebase';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { useJsApiLoader, GoogleMap, Marker, InfoWindow } from '@react-google-maps/api';

const mapContainerStyle = { width: '100%', height: '400px', borderRadius: '12px', marginBottom: '24px' };
const defaultCenter = { lat: 12.9716, lng: 77.5946 };
const libraries = ['places'];

const TrackDelay = () => {
  const [delays, setDelays] = useState([]);
  const [selectedMarker, setSelectedMarker] = useState(null);

  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: GOOGLE_MAPS_API_KEY,
    libraries
  });

  useEffect(() => {
    const q = query(collection(db, 'delays'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setDelays(data);
    });
    return () => unsubscribe();
  }, []);

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'High': return 'var(--danger-color)';
      case 'Medium': return 'var(--warning-color)';
      case 'Low': return 'var(--success-color)';
      default: return 'var(--primary-color)';
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', color: 'var(--primary-color)' }}>Track Delays</h1>
          <p style={{ color: 'var(--text-muted)' }}>Real-time updates on reported transport issues.</p>
        </div>
        <div style={{ display: 'flex', gap: '16px' }}>
          <Link to="/transport" className="glass-button-outline">Back to Report</Link>
          <button className="glass-button" style={{ cursor: 'default' }}>Track Delays</button>
        </div>
      </div>

      {isLoaded && (
        <div className="glass-panel" style={{ padding: '8px', marginBottom: '24px' }}>
          <GoogleMap mapContainerStyle={mapContainerStyle} center={defaultCenter} zoom={12}>
            {delays.map(delay => (
              delay.lat && delay.lng && (
                <Marker 
                  key={delay.id} 
                  position={{ lat: delay.lat, lng: delay.lng }} 
                  onClick={() => setSelectedMarker(delay)}
                />
              )
            ))}

            {selectedMarker && (
              <InfoWindow
                position={{ lat: selectedMarker.lat, lng: selectedMarker.lng }}
                onCloseClick={() => setSelectedMarker(null)}
              >
                <div style={{ color: '#000', padding: '8px' }}>
                  <h3 style={{ margin: '0 0 4px', fontSize: '1rem' }}>{selectedMarker.vehicle}</h3>
                  <p style={{ margin: '0', fontSize: '0.8rem' }}>{selectedMarker.issue} - {selectedMarker.severity}</p>
                </div>
              </InfoWindow>
            )}
          </GoogleMap>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '24px' }}>
        {delays.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No delays reported yet.</p>
        ) : (
          delays.map((delay, index) => (
            <motion.div key={delay.id} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: index * 0.1 }}>
              <div className="glass-card" style={{ padding: '24px', borderLeft: `4px solid ${getSeverityColor(delay.severity)}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                  <h3 style={{ fontSize: '1.25rem', color: 'var(--text-main)', margin: 0 }}>{delay.vehicle}</h3>
                  <span className="glass-panel" style={{ padding: '4px 12px', fontSize: '0.75rem', fontWeight: 600, color: getSeverityColor(delay.severity) }}>
                    {delay.severity} Priority
                  </span>
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)' }}>
                    <AlertTriangle size={18} /> <span style={{ fontWeight: 500 }}>Cause:</span> {delay.issue}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', color: 'var(--text-muted)' }}>
                    <MapPin size={18} style={{ marginTop: '2px' }} /> 
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span><span style={{ fontWeight: 500 }}>Area:</span> {delay.location}</span>
                      {delay.lat && delay.lng && (
                        <span style={{ fontSize: '0.8rem', opacity: 0.7 }}>
                          {delay.lat.toFixed(4)}° N, {delay.lng.toFixed(4)}° E
                        </span>
                      )}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)' }}>
                    <Clock size={18} /> <span style={{ fontWeight: 500 }}>Reported:</span> {delay.createdAt ? new Date(delay.createdAt.toDate()).toLocaleString() : 'Just now'}
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </motion.div>
  );
};

export default TrackDelay;
