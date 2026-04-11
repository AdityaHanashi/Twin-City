import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bell, AlertCircle, Trash2 } from 'lucide-react';
import { db, auth } from '../firebase';
import { collection, onSnapshot, query, orderBy, deleteDoc, doc } from 'firebase/firestore';

const Navbar = () => {
  const [notifications, setNotifications] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    const q1 = query(collection(db, 'delays'), orderBy('createdAt', 'desc'));
    const unsub1 = onSnapshot(q1, (snap) => {
      const data = snap.docs.map(doc => ({ id: doc.id, type: 'delay', ...doc.data() }));
      setNotifications(prev => {
        const others = prev.filter(p => p.type !== 'delay');
        return [...others, ...data].sort((a,b) => (b.createdAt?.toMillis() || 0) - (a.createdAt?.toMillis() || 0));
      });
    });

    const q2 = query(collection(db, 'safety_logs'), orderBy('timestamp', 'desc'));
    const unsub2 = onSnapshot(q2, (snap) => {
       const data = snap.docs.map(doc => ({ id: doc.id, type: 'safety', ...doc.data() }));
       setNotifications(prev => {
         const others = prev.filter(p => p.type !== 'safety');
         return [...others, ...data].sort((a,b) => (new Date(b.timestamp).getTime() || 0) - (new Date(a.timestamp).getTime() || 0));
       });
    });

    return () => { unsub1(); unsub2(); };
  }, []);

  const handleDismiss = async (id, type) => {
     // Admin can remove from DB so it's gone from notifications everywhere
     if (auth.currentUser && auth.currentUser.email === 'admin@twincity.com') {
        const col = type === 'safety' ? 'safety_logs' : 'delays';
        await deleteDoc(doc(db, col, id));
     } else {
        // Just hide locally for non-admins if they click
        setNotifications(prev => prev.filter(n => n.id !== id));
     }
  };

  return (
    <nav className="glass-panel" style={{ margin: '16px', padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative', zIndex: 50 }}>
      <Link to="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--primary-color)', fontWeight: 'bold', fontSize: '1.25rem' }}>
        <img src="/logo/logo1.jpeg" alt="Twin City" style={{ height: '32px', objectFit: 'contain' }} />
      </Link>
      
      <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
        <a href="#about" style={{ fontWeight: 500 }}>About Us</a>
        <a href="#contact" style={{ fontWeight: 500 }}>Contact Us</a>
        
        <div style={{ position: 'relative' }}>
           <button onClick={() => setShowDropdown(!showDropdown)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', position: 'relative', color: 'var(--text-main)' }}>
              <Bell size={24} />
              {notifications.length > 0 && (
                 <span style={{ position: 'absolute', top: '-4px', right: '-4px', background: 'var(--danger-color)', color: '#fff', fontSize: '0.65rem', fontWeight: 'bold', padding: '2px 6px', borderRadius: '10px' }}>
                    {notifications.length}
                 </span>
              )}
           </button>

           {showDropdown && (
              <div className="glass-panel" style={{ position: 'absolute', top: '40px', right: 0, width: '320px', maxHeight: '400px', overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                 <h3 style={{ margin: '0 0 8px', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}><AlertCircle size={18} /> Notifications</h3>
                 {notifications.length === 0 ? (
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No new reports.</p>
                 ) : (
                    notifications.map(n => (
                       <div key={n.id} style={{ background: 'rgba(255,255,255,0.05)', padding: '12px', borderRadius: '8px', position: 'relative' }}>
                          <button onClick={() => handleDismiss(n.id, n.type)} style={{ position: 'absolute', top: '8px', right: '8px', background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><Trash2 size={14} /></button>
                          {n.type === 'delay' ? (
                             <>
                                <strong style={{ display: 'block', fontSize: '0.875rem', color: 'var(--warning-color)' }}>{n.vehicle}: {n.issue}</strong>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{n.location}</span>
                             </>
                          ) : (
                             <>
                                <strong style={{ display: 'block', fontSize: '0.875rem', color: 'var(--danger-color)' }}>Women Safety Alert</strong>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Action: {n.action}</span>
                             </>
                          )}
                       </div>
                    ))
                 )}
              </div>
           )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
