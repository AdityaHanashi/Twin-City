import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShieldAlert, Trash2, CheckCircle, Filter, MapPin, ArrowLeft } from 'lucide-react';
import { toast } from 'react-toastify';
import { db } from '../firebase';
import { collection, query, orderBy, onSnapshot, doc, updateDoc, deleteDoc } from 'firebase/firestore';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [filter, setFilter] = useState('All');
  const [activeTab, setActiveTab] = useState('issues'); // issues, safety, potholes
  const [modalImage, setModalImage] = useState(null);
  const [potholeReports, setPotholeReports] = useState([]);
  
  const [dummyIssues, setDummyIssues] = useState([
    { id: 'TR-492', category: 'Transport', description: 'Road Block on MG Road', priority: 'High', status: 'Pending', date: 'Oct 24, 2023', isDummy: true },
    { id: 'DU-844', category: 'Dumping', description: 'Dump behind mall', priority: 'High', status: 'Pending', date: 'Oct 22, 2023', isDummy: true },
  ]);
  const [firebaseIssues, setFirebaseIssues] = useState([]);
  const [safetyLogs, setSafetyLogs] = useState([]);

  useEffect(() => {
    // Fetch safety logs
    const qSafety = query(collection(db, 'safety_logs'), orderBy('timestamp', 'desc'));
    const unsubSafety = onSnapshot(qSafety, (snapshot) => {
      const logs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setSafetyLogs(logs);
    });

    // Fetch Utilities Reports (including Potholes)
    const qUtils = query(collection(db, 'utilities'), orderBy('createdAt', 'desc'));
    const unsubUtils = onSnapshot(qUtils, (snapshot) => {
      const fbData = snapshot.docs.map(docSnap => {
        const data = docSnap.data();
        let priority = 'Medium';
        if (data.type === 'Pothole') {
            priority = data.area_status === 'danger' ? 'High' : (data.area_status === 'moderate' ? 'Medium' : 'Low');
        }

        return {
          id: docSnap.id,
          category: 'Utilities',
          description: data.type === 'Pothole' ? `Pothole Alert at ${data.location || 'Unknown'}` : `${data.type} at ${data.location || 'Unknown'}`,
          priority: priority,
          status: data.status || 'Pending',
          date: data.createdAt ? new Date(data.createdAt.toDate()).toLocaleDateString() : 'Today',
          isDummy: false
        };
      });
      setFirebaseIssues(fbData);
    });

    // Fetch Potholes
    const qPotholes = query(collection(db, 'potholes'), orderBy('timestamp', 'desc'));
    const unsubPotholes = onSnapshot(qPotholes, (snapshot) => {
      const logs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setPotholeReports(logs);
    });

    return () => {
       unsubSafety();
       unsubUtils();
       unsubPotholes();
    };
  }, []);

  const issues = [...dummyIssues, ...firebaseIssues];

  const handleResolve = async (id, isDummy) => {
    if (isDummy) {
      setDummyIssues(dummyIssues.map(issue => issue.id === id ? { ...issue, status: 'Resolved' } : issue));
      toast.success(`Issue ${id} marked as resolved.`);
      return;
    }
    
    try {
      await updateDoc(doc(db, 'utilities', id), { status: 'Resolved' });
      toast.success(`Issue resolved in Database!`);
    } catch (e) {
      toast.error('Failed to resolve issue: ' + e.message);
    }
  };

  const handleDelete = async (id, isDummy) => {
    if(confirm('Are you sure you want to delete this issue record?')) {
      if (isDummy) {
        setDummyIssues(dummyIssues.filter(issue => issue.id !== id));
        toast.info(`Issue ${id} deleted.`);
        return;
      }

      try {
        await deleteDoc(doc(db, 'utilities', id));
        toast.info(`Issue permanently deleted from Database.`);
      } catch (e) {
        toast.error('Failed to delete issue: ' + e.message);
      }
    }
  };

  const handlePotholeResolve = async (id) => {
    try {
      await deleteDoc(doc(db, 'potholes', id));
      toast.success(`Pothole report marked as solved & removed!`);
    } catch (e) {
      toast.error('Failed to resolve pothole: ' + e.message);
    }
  };

  const filteredIssues = filter === 'All' ? issues : issues.filter(i => i.category === filter);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <button 
            onClick={() => navigate('/')} 
            className="glass-button" 
            style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', background: '#000', color: '#fff', border: '1px solid #333' }}
          >
            <ArrowLeft size={18} /> Back
          </button>
          <h1 style={{ fontSize: '2rem', color: 'var(--primary-color)', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <ShieldAlert size={32} /> Admin Dashboard
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>Manage civic issues and monitor live SOS and safety activities.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '32px' }}>
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', background: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.3)' }}>
           <h3 style={{ margin: '0 0 8px', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Total Civic Issues</h3>
           <span style={{ fontSize: '2rem', fontWeight: 'bold', color: '#3b82f6' }}>{issues.length}</span>
        </div>
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
           <h3 style={{ margin: '0 0 8px', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Active SOS Alerts</h3>
           <span style={{ fontSize: '2rem', fontWeight: 'bold', color: '#ef4444' }}>{safetyLogs.filter(l => l.action === 'SOS_ACTIVATED').length}</span>
        </div>
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
           <h3 style={{ margin: '0 0 8px', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Active Safe Routes</h3>
           <span style={{ fontSize: '2rem', fontWeight: 'bold', color: '#10b981' }}>{safetyLogs.filter(l => l.action === 'SAFE_ROUTE_REQUESTED').length}</span>
        </div>
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', background: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.3)' }}>
           <h3 style={{ margin: '0 0 8px', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Cabs Dispatched</h3>
           <span style={{ fontSize: '2rem', fontWeight: 'bold', color: '#f59e0b' }}>{safetyLogs.filter(l => l.action === 'CAB_BOOKED').length}</span>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
        <button className={activeTab === 'issues' ? 'glass-button' : 'glass-button-outline'} onClick={() => setActiveTab('issues')}>Civic Issues</button>
        <button className={activeTab === 'potholes' ? 'glass-button' : 'glass-button-outline'} onClick={() => setActiveTab('potholes')}>Pothole Reports</button>
        <button className={activeTab === 'safety' ? 'glass-button' : 'glass-button-outline'} style={{ borderColor: activeTab==='safety'?'var(--danger-color)':'inherit' }} onClick={() => setActiveTab('safety')}>🚨 Safety Monitor</button>
      </div>

      {activeTab === 'issues' && (
        <div className="glass-card" style={{ overflow: 'hidden' }}>
          <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '16px', borderBottom: '1px solid var(--glass-border)' }}>
             <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '8px 16px' }}>
                <Filter size={18} color="var(--text-muted)" />
                <span style={{ fontWeight: 500, fontSize: '0.875rem' }}>Filter by:</span>
                <select className="glass-input" style={{ width: 'auto', padding: '6px 12px' }} value={filter} onChange={(e) => setFilter(e.target.value)}>
                  {['All', 'Transport', 'Utilities'].map(f => <option key={f} value={f}>{f}</option>)}
                </select>
              </div>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'rgba(0,0,0,0.05)', borderBottom: '1px solid var(--glass-border)' }}>
                <th style={{ padding: '16px 24px', fontWeight: 600 }}>ID</th>
                <th style={{ padding: '16px 24px', fontWeight: 600 }}>Category</th>
                <th style={{ padding: '16px 24px', fontWeight: 600 }}>Description</th>
                <th style={{ padding: '16px 24px', fontWeight: 600 }}>Priority</th>
                <th style={{ padding: '16px 24px', fontWeight: 600 }}>Status</th>
                <th style={{ padding: '16px 24px', fontWeight: 600, textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredIssues.map((issue) => (
                <tr key={issue.id} style={{ borderBottom: '1px solid var(--glass-border)' }}>
                  <td style={{ padding: '16px 24px', fontWeight: 500, fontSize: '0.85rem', color: 'var(--text-muted)' }}>{issue.id.length > 10 ? issue.id.substring(0,6).toUpperCase() : issue.id}</td>
                  <td style={{ padding: '16px 24px' }}>
                    <span style={{ 
                      padding: '4px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 600,
                      background: issue.category === 'Transport' ? 'rgba(59, 130, 246, 0.1)' : issue.category === 'Utilities' ? 'rgba(245, 158, 11, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                      color: issue.category === 'Transport' ? '#3b82f6' : issue.category === 'Utilities' ? '#f59e0b' : '#ef4444'
                    }}>
                      {issue.category}
                    </span>
                  </td>
                  <td style={{ padding: '16px 24px' }}>{issue.description}</td>
                  <td style={{ padding: '16px 24px' }}>
                    <span style={{ color: issue.priority === 'High' ? 'var(--danger-color)' : issue.priority === 'Medium' ? 'var(--warning-color)' : 'var(--success-color)', fontWeight: 600 }}>
                      {issue.priority}
                    </span>
                  </td>
                  <td style={{ padding: '16px 24px' }}>
                     <span style={{ 
                       display: 'inline-block',
                       padding: '4px 12px', 
                       borderRadius: '12px', 
                       fontSize: '0.75rem', 
                       fontWeight: 600,
                       background: issue.status === 'Resolved' ? 'rgba(16, 185, 129, 0.1)' : issue.status === 'Analyzed' ? 'rgba(59, 130, 246, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                       color: issue.status === 'Resolved' ? 'var(--success-color)' : issue.status === 'Analyzed' ? '#3b82f6' : 'var(--warning-color)'
                     }}>
                       {issue.status}
                     </span>
                  </td>
                  <td style={{ padding: '16px 24px', textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                      {issue.status !== 'Resolved' && (
                        <button onClick={() => handleResolve(issue.id, issue.isDummy)} className="glass-button-outline" style={{ padding: '6px', color: 'var(--success-color)', borderColor: 'var(--success-color)' }} title="Mark Resolved">
                          <CheckCircle size={16} />
                        </button>
                      )}
                      <button onClick={() => handleDelete(issue.id, issue.isDummy)} className="glass-button-outline" style={{ padding: '6px', color: 'var(--danger-color)', borderColor: 'var(--danger-color)' }} title="Delete Record">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredIssues.length === 0 && (
            <div style={{ padding: '32px', textAlign: 'center', color: 'var(--text-muted)' }}>
              No issues found for the selected filter.
            </div>
          )}
        </div>
      )}

      {activeTab === 'safety' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '24px' }}>
          <div className="glass-card" style={{ padding: '24px' }}>
             <h2 style={{ fontSize: '1.5rem', marginBottom: '16px', color: 'var(--danger-color)' }}>Safety & SOS Logs</h2>
             {safetyLogs.length === 0 ? (
               <p style={{ color: 'var(--text-muted)' }}>No safety logs found.</p>
             ) : (
               <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                 {safetyLogs.map(log => (
                   <div key={log.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.1)', padding: '16px', borderRadius: '12px', borderLeft: log.action.includes('SOS') ? '4px solid var(--danger-color)' : '4px solid var(--success-color)' }}>
                     <div>
                       <h3 style={{ fontSize: '1.1rem', margin: '0 0 4px', color: log.action.includes('SOS') ? 'var(--danger-color)' : 'inherit' }}>{log.action.replace(/_/g, ' ')}</h3>
                       <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', margin: 0 }}>
                         User: {log.userId?.substring(0,8) || 'Unknown'}... &bull; Time: {new Date(log.timestamp).toLocaleString()}
                       </p>
                     </div>
                     <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <MapPin size={16} color="var(--primary-color)" />
                        <span style={{ fontSize: '0.875rem' }}>{log.location?.lat?.toFixed(4)}, {log.location?.lng?.toFixed(4)}</span>
                     </div>
                   </div>
                 ))}
               </div>
             )}
          </div>
        </div>
      )}

      {activeTab === 'potholes' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px' }}>
          {potholeReports.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No pothole reports found.</p>
          ) : (
            potholeReports.map(report => (
              <div key={report.id} className="glass-card" style={{ padding: '16px', display: 'flex', flexDirection: 'column' }}>
                <img 
                  src={report.image_url || 'https://via.placeholder.com/300x150?text=No+Image'} 
                  alt="pothole" 
                  style={{ width: '100%', height: '200px', objectFit: 'cover', borderRadius: '8px', cursor: 'pointer', marginBottom: '16px', background: '#ccc' }} 
                  onClick={() => report.image_url && setModalImage(report.image_url)}
                  onError={(e) => { e.target.onerror = null; e.target.src = 'https://via.placeholder.com/300x150?text=Offline/Missing'; }}
                />
                <div style={{ marginBottom: '8px', display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontWeight: 600 }}>Severity: <span style={{ color: report.severity === 'high' ? 'var(--danger-color)' : (report.severity === 'moderate' ? 'var(--warning-color)' : 'var(--success-color)') }}>{report.severity}</span></span>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{report.timestamp?.toDate ? report.timestamp.toDate().toLocaleString() : 'Recent'}</span>
                </div>
                <div style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                   <MapPin size={16} color="var(--primary-color)" />
                   <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Location Lat/Lng: {report.lat?.toFixed(4)}, {report.lng?.toFixed(4)}</span>
                </div>
                <button 
                  onClick={() => handlePotholeResolve(report.id)} 
                  className="glass-button" 
                  style={{ marginTop: 'auto', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}
                >
                  <CheckCircle size={18} /> Mark as Solved
                </button>
              </div>
            ))
          )}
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

export default AdminDashboard;
