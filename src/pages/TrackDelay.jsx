import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { MapPin, Clock, AlertTriangle, CheckCircle, Trash2 } from 'lucide-react';
import { db, GOOGLE_MAPS_API_KEY } from '../firebase';
import { collection, query, orderBy, onSnapshot, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { useJsApiLoader, GoogleMap, Marker, InfoWindow } from '@react-google-maps/api';

const mapContainerStyle = { width: '100%', height: '400px', borderRadius: '12px', marginBottom: '24px' };
const defaultCenter = { lat: 12.9716, lng: 77.5946 };
const libraries = ['places'];

const TrackDelay = () => {
  const [delays, setDelays] = useState([]);
  const [selectedMarker, setSelectedMarker] = useState(null);
  const [modalImage, setModalImage] = useState(null);

  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: GOOGLE_MAPS_API_KEY,
    libraries
  });

  useEffect(() => {
    const q = query(collection(db, 'delays'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const now = Date.now();
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })).filter(delay => {
        if (!delay.createdAt) return true;
        const createdAtTime = delay.createdAt.toMillis ? delay.createdAt.toMillis() : delay.createdAt.toDate().getTime();
        return (now - createdAtTime) <= 3600000;
      });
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

  const handleResolve = async (id) => {
    try {
      await updateDoc(doc(db, 'delays', id), { status: 'Resolved' });
    } catch (e) { console.error("Error updating", e); }
  };

  const handleRemove = async (id) => {
    try {
      await deleteDoc(doc(db, 'delays', id));
    } catch (e) { console.error("Error removing", e); }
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
          <p style={{ color: 'var(--text-muted)' }}>No delays reported yet in the last hour.</p>
        ) : (
          delays.map((delay, index) => (
            <motion.div key={delay.id} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: index * 0.1 }}>
              <div className="glass-card" style={{ padding: '0', overflow: 'hidden', borderLeft: `6px solid ${getSeverityColor(delay.severity)}`, display: 'flex', flexDirection: 'column', height: '100%' }}>
                
                {delay.imageUrl && (
                  <img src={delay.imageUrl} onClick={() => setModalImage(delay.imageUrl)} alt="Delay Proof" style={{ width: '100%', height: '180px', objectFit: 'cover', cursor: 'pointer', background: '#ccc' }} />
                )}

                <div style={{ padding: '24px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                    <h3 style={{ fontSize: '1.25rem', color: 'var(--text-main)', margin: 0 }}>{delay.vehicle}</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'flex-end' }}>
                      <span className="glass-panel" style={{ padding: '4px 12px', fontSize: '0.75rem', fontWeight: 600, color: getSeverityColor(delay.severity), textTransform: 'uppercase' }}>
                        {delay.severity} Priority
                      </span>
                      {delay.status === 'Resolved' && (
                        <span style={{ fontSize: '0.75rem', color: 'var(--success-color)', fontWeight: 'bold' }}>✓ RESOLVED</span>
                      )}
                    </div>
                  </div>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)' }}>
                      <AlertTriangle size={18} /> <span style={{ fontWeight: 500 }}>Cause:</span> {delay.issue}
                    </div>
                    {delay.description && (
                      <p style={{ margin: '0 0 0 26px', fontSize: '0.85rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>"{delay.description}"</p>
                    )}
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
                      <Clock size={18} /> <span style={{ fontWeight: 500 }}>Reported:</span> {delay.createdAt ? new Date(delay.createdAt.toDate ? delay.createdAt.toDate().getTime() : delay.createdAt).toLocaleTimeString() : 'Just now'}
                    </div>
                  </div>

                  <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid var(--glass-border)', display: 'flex', gap: '8px' }}>
                    <button 
                      onClick={() => handleResolve(delay.id)} 
                      disabled={delay.status === 'Resolved'}
                      className={delay.status === 'Resolved' ? "glass-button-outline" : "glass-button"} 
                      style={{ flex: 1, padding: '8px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', opacity: delay.status === 'Resolved' ? 0.5 : 1, background: delay.status !== 'Resolved' ? 'var(--success-color)' : '', border: delay.status !== 'Resolved' ? 'none' : '' }}
                    >
                      <CheckCircle size={16} /> {delay.status === 'Resolved' ? 'Resolved' : 'Mark Resolved'}
                    </button>
                    <button 
                      onClick={() => handleRemove(delay.id)} 
                      style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid var(--danger-color)', color: 'var(--danger-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'transparent', cursor: 'pointer', transition: 'all 0.2s' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {modalImage && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000 }} onClick={() => setModalImage(null)}>
          <img src={modalImage} alt="Fullscreen delay" style={{ maxHeight: '90vh', maxWidth: '90vw', borderRadius: '8px', border: '2px solid var(--primary-color)' }} />
        </div>
      )}
    </motion.div>
  );
};

export default TrackDelay;
