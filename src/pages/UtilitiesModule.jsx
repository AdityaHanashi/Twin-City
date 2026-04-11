import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Lightbulb, MapPin, CheckCircle } from 'lucide-react';
import { toast } from 'react-toastify';
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp, query, orderBy, onSnapshot } from 'firebase/firestore';
import LocationPicker from '../components/LocationPicker';
import PotholeMap from '../components/PotholeMap';

const UtilitiesModule = () => {
  const [issueType, setIssueType] = useState('Streetlight Issues');
  const [location, setLocation] = useState('');
  const [coords, setCoords] = useState(null);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [trackedIssues, setTrackedIssues] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [potholeResults, setPotholeResults] = useState(null);
  const [livePotholes, setLivePotholes] = useState([]);
  const [modalImage, setModalImage] = useState(null);

  const getDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371e3;
    const phi1 = lat1 * Math.PI/180;
    const phi2 = lat2 * Math.PI/180;
    const deltaPhi = (lat2-lat1) * Math.PI/180;
    const deltaLambda = (lon2-lon1) * Math.PI/180;
    const a = Math.sin(deltaPhi/2) * Math.sin(deltaPhi/2) +
              Math.cos(phi1) * Math.cos(phi2) *
              Math.sin(deltaLambda/2) * Math.sin(deltaLambda/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  useEffect(() => {
    // Reports Table live feed
    const q = query(collection(db, 'utilities'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setTrackedIssues(data);
    });

    // Potholes Map live feed
    const unsubscribePotholes = onSnapshot(collection(db, 'potholes'), (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setLivePotholes(data);
    });

    return () => {
       unsubscribe();
       unsubscribePotholes();
    };
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    setShowConfirmation(true);
  };

  const confirmSubmit = async () => {
    setShowConfirmation(false);
    setIsSubmitting(true);
    try {
      let areaStatus = null;
      let finalData = null;

      if (issueType === 'Pothole') {
        if (!selectedFile || !coords) {
            toast.error('Please select a file and location for Pothole analysis.');
            setIsSubmitting(false);
            return;
        }
        
        toast.info('Analyzing road conditions with YOLO model...', { autoClose: 3000 });
        const formData = new FormData();
        formData.append("file", selectedFile);
        formData.append("lat", coords.lat);
        formData.append("lng", coords.lng);

        const response = await fetch("http://127.0.0.1:8000/detect-pothole", {
            method: "POST",
            body: formData
        });

        if (response.ok) {
            const data = await response.json();
            if (data.error) {
                throw new Error("Backend Model Error: " + data.error);
            }
            finalData = data;
            areaStatus = data.area_status;
            setPotholeResults(data);
            
            
            // Store pothole zone data globally for routing cache/map layer preparation
            const existingZones = JSON.parse(localStorage.getItem('potholeZones') || '[]');
            existingZones.push({ lat: data.lat, lng: data.lng, area_status: data.area_status });
            localStorage.setItem('potholeZones', JSON.stringify(existingZones));

            // PART 2 & 3: Save real data in Firestore independent potholes system
            await addDoc(collection(db, 'potholes'), {
               type: "pothole",
               pothole_count: data.pothole_count,
               severity: data.severity,
               area_status: data.area_status,
               lat: data.lat,
               lng: data.lng,
               image_url: data.image_url,
               timestamp: new Date()
            });
        } else {
            throw new Error(`API Error: ${response.status}`);
        }
      }

      await addDoc(collection(db, 'utilities'), {
        type: issueType,
        location,
        lat: coords?.lat || null,
        lng: coords?.lng || null,
        status: issueType === 'Pothole' ? 'Analyzed' : 'Pending',
        area_status: areaStatus,
        metrics: finalData,
        createdAt: serverTimestamp()
      });

      toast.success(issueType === 'Pothole' ? 'Pothole analysis complete & logged!' : 'Public utility issue reported successfully!');
      
      // Keep results visible on screen if it was a pothole
      if (issueType !== 'Pothole') {
          setIssueType('Streetlight Issues');
          setLocation('');
          setCoords(null);
      }
      setSelectedFile(null);
    } catch (error) {
      toast.error('Failed to process request: ' + error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
      <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '2rem', color: 'var(--primary-color)' }}>Public Utilities & Environment</h1>
        <p style={{ color: 'var(--text-muted)' }}>Report and track streetlight, electricity, sewage, and illegal dumping issues.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '24px' }}>
        {/* Report Form */}
        <div className="glass-card" style={{ padding: '32px' }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Lightbulb color="var(--primary-color)" /> Report Issue
          </h2>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>Issue Type</label>
              <select className="glass-input" value={issueType} onChange={(e) => setIssueType(e.target.value)} required>
                {['Streetlight Issues', 'Electricity Issues', 'Sewage Issues', 'Illegal Dumping', 'Pothole'].map(i => <option key={i} value={i}>{i}</option>)}
              </select>
            </div>
            
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>
                {issueType === 'Pothole' ? 'Upload Video/Image for YOLO Analysis' : `Upload Evidence for ${issueType}`}
              </label>
              <input 
                type="file" 
                accept="image/*,video/*" 
                onChange={(e) => setSelectedFile(e.target.files[0])}
                className="glass-input" 
                style={{ width: '100%', padding: '10px' }} 
                required 
              />
            </div>
            <div style={{ marginBottom: '16px' }}>
              <LocationPicker 
                onLocationSelect={(loc) => { 
                  setLocation(loc.address); 
                  setCoords({ lat: loc.lat, lng: loc.lng }); 
                }} 
              />
            </div>
            <button type="submit" className="glass-button" disabled={isSubmitting} style={{ marginTop: '8px', width: '100%', padding: '12px', opacity: isSubmitting ? 0.7 : 1 }}>
              {isSubmitting ? 'Submitting...' : 'Submit Request'}
            </button>
          </form>
        </div>

        {/* Realtime Pothole Map Feedback UI */}
        {potholeResults && (
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-card" style={{ padding: '32px', gridColumn: '1 / -1', borderLeft: `6px solid ${potholeResults.area_status === 'danger' ? 'var(--danger-color)' : (potholeResults.area_status === 'moderate' ? 'var(--warning-color)' : 'var(--success-color)')}` }}>
                <h2 style={{ fontSize: '1.5rem', marginBottom: '16px' }}>Detection Results</h2>
                <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
                    <div style={{ flex: 1, minWidth: '150px' }}>
                        <p style={{ color: 'var(--text-muted)', margin: '0 0 4px' }}>Detected Count</p>
                        <h3 style={{ fontSize: '2rem', margin: 0, color: 'var(--text-main)' }}>{potholeResults.pothole_count}</h3>
                    </div>
                    <div style={{ flex: 1, minWidth: '150px' }}>
                        <p style={{ color: 'var(--text-muted)', margin: '0 0 4px' }}>Avg Severity</p>
                        <h3 style={{ fontSize: '1.5rem', margin: 0, textTransform: 'capitalize', color: potholeResults.severity === 'high' ? 'var(--danger-color)' : (potholeResults.severity === 'moderate' ? 'var(--warning-color)' : 'var(--success-color)') }}>{potholeResults.severity}</h3>
                    </div>
                    <div style={{ flex: 1, minWidth: '150px' }}>
                        <p style={{ color: 'var(--text-muted)', margin: '0 0 4px' }}>Route Safety Area</p>
                        <h3 style={{ fontSize: '1.5rem', margin: 0, textTransform: 'uppercase', color: potholeResults.area_status === 'danger' ? 'var(--danger-color)' : (potholeResults.area_status === 'moderate' ? 'var(--warning-color)' : 'var(--success-color)') }}>{potholeResults.area_status}</h3>
                    </div>
                </div>
                <p style={{ margin: '16px 0 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Location coordinates have been logged to the centralized database to optimize future routing logic.</p>
                <button onClick={() => setPotholeResults(null)} className="glass-button-outline" style={{ marginTop: '16px' }}>Clear View</button>
            </motion.div>
        )}

        {/* Live Reusable Maps Interface */}
        {coords && (
           <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="glass-card" style={{ padding: '32px', gridColumn: '1 / -1' }}>
             <h2 style={{ fontSize: '1.5rem', marginBottom: '16px' }}>Local Area Safety Watch (500m)</h2>
             <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>Real-time spatial visualization isolating infrastructure defects around selected map coordinates.</p>
             <div style={{ pointerEvents: isSubmitting ? 'none' : 'auto', opacity: isSubmitting ? 0.6 : 1 }}>
               <PotholeMap 
                  center={coords} 
                  potholes={livePotholes.filter(p => getDistance(coords.lat, coords.lng, p.lat, p.lng) <= 500)} 
               />
             </div>
           </motion.div>
        )}

        {/* Track Issues */}
        <div className="glass-card" style={{ padding: '32px' }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '24px' }}>Your Reports</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {trackedIssues.length === 0 ? <p style={{ color: 'var(--text-muted)' }}>No reports submitted yet.</p> : null}
            {trackedIssues.map((issue, index) => (
               <motion.div key={issue.id || index} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: index * 0.1 }}>
                 <div className="glass-panel" style={{ padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                   <div>
                     <h3 style={{ fontSize: '1.1rem', marginBottom: '4px' }}>{issue.type}</h3>
                     <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{issue.location} &bull; {issue.createdAt ? new Date(issue.createdAt.toDate()).toLocaleDateString() : 'Today'}</p>
                   </div>
                   <div style={{ textAlign: 'right' }}>
                     <span style={{ 
                       display: 'inline-block',
                       padding: '4px 12px', 
                       borderRadius: '12px', 
                       fontSize: '0.75rem', 
                       fontWeight: 600,
                       background: issue.status === 'Resolved' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                       color: issue.status === 'Resolved' ? 'var(--success-color)' : 'var(--warning-color)'
                     }}>
                       {issue.status}
                     </span>
                     <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>ID: {issue.id ? issue.id.substring(0, 5) : 'New'}</p>
                   </div>
                 </div>
               </motion.div>
            ))}
          </div>
        </div>

        {/* Live Pothole Images */}
        <div className="glass-card" style={{ padding: '32px', gridColumn: '1 / -1' }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '24px' }}>Real-World Pothole Proof</h2>
          <div style={{ display: 'flex', gap: '16px', overflowX: 'auto', paddingBottom: '16px' }}>
            {livePotholes.map(report => (
              <div key={report.id} className="glass-panel" style={{ minWidth: '250px', padding: '16px' }}>
                <img 
                  src={report.image_url || 'https://via.placeholder.com/300x150?text=No+Image'} 
                  alt="pothole" 
                  style={{ width: '100%', height: '150px', objectFit: 'cover', borderRadius: '8px', cursor: 'pointer', marginBottom: '12px', background: '#ccc' }} 
                  onClick={() => report.image_url && setModalImage(report.image_url)}
                  onError={(e) => { e.target.onerror = null; e.target.src = 'https://via.placeholder.com/300x150?text=Offline/Missing'; }}
                />
                <p style={{ margin: '4px 0', fontWeight: 600 }}>Severity: <span style={{ color: report.severity === 'high' ? 'var(--danger-color)' : (report.severity === 'moderate' ? 'var(--warning-color)' : 'var(--success-color)') }}>{report.severity}</span></p>
                <p style={{ margin: '4px 0', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Status: {report.area_status}</p>
              </div>
            ))}
            {livePotholes.length === 0 && <p style={{ color: 'var(--text-muted)' }}>No live reports available.</p>}
          </div>
        </div>
      </div>

      {/* Confirmation Popup */}
      {showConfirmation && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '16px' }}>
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-card" style={{ background: 'white', padding: '32px', maxWidth: '400px', width: '100%', textAlign: 'center' }}>
            <div style={{ width: '64px', height: '64px', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', color: 'var(--success-color)' }}>
              <CheckCircle size={32} />
            </div>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '8px' }}>Confirm Submission</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>Are you sure the details provided are correct? A team will be dispatched based on this report.</p>
            <div style={{ display: 'flex', gap: '16px' }}>
              <button onClick={() => setShowConfirmation(false)} className="glass-button-outline" style={{ flex: 1, borderColor: '#d1d5db', color: 'var(--text-main)' }}>Cancel</button>
              <button onClick={confirmSubmit} className="glass-button" style={{ flex: 1 }}>Submit</button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Image Modal Full Screen */}
      {modalImage && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000 }} onClick={() => setModalImage(null)}>
          <img src={modalImage} alt="Fullscreen pothole" style={{ maxHeight: '90vh', maxWidth: '90vw', borderRadius: '8px', border: '2px solid var(--primary-color)' }} />
        </div>
      )}
    </motion.div>
  );
};

export default UtilitiesModule;
