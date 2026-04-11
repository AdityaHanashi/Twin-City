import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Bus, Lightbulb, ShieldAlert, MapPin, AlertTriangle, Activity } from 'lucide-react';
import { toast } from 'react-toastify';

const Dashboard = () => {
  const [locationPerm, setLocationPerm] = useState(null);
  const [nearbyPotholes, setNearbyPotholes] = useState(null);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          setLocationPerm('granted');
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          
          try {
            const response = await fetch(`http://127.0.0.1:8000/nearby-potholes?lat=${lat}&lng=${lng}`);
            if (response.ok) {
              const data = await response.json();
              
              // RED ZONE LOGIC: Calculate aggregate pothole counts
              let totalPotholes = 0;
              let overallSeverity = 'low';
              let latestTimestamp = null;
              
              data.reports.forEach(r => {
                 totalPotholes += r.pothole_count;
                 if (r.severity === 'high') overallSeverity = 'high';
                 else if (r.severity === 'moderate' && overallSeverity !== 'high') overallSeverity = 'moderate';
                 
                 if (!latestTimestamp || new Date(r.timestamp) > new Date(latestTimestamp)) {
                    latestTimestamp = r.timestamp;
                 }
              });

              let zoneColor = '#10b981'; // GREEN
              let areaStatus = 'safe';
              if (totalPotholes >= 20) {
                 zoneColor = '#ef4444'; // RED
                 areaStatus = 'danger';
              } else if (totalPotholes >= 10) {
                 zoneColor = '#f59e0b'; // YELLOW
                 areaStatus = 'moderate';
              }

              // Store data for Map preparation 
              setNearbyPotholes({
                total: totalPotholes,
                severity: overallSeverity,
                area_status: areaStatus,
                timestamp: latestTimestamp ? new Date(latestTimestamp).toLocaleTimeString() : 'N/A',
                color: zoneColor,
                lat,
                lng
              });
            }
          } catch (e) {
            console.error("Failed to fetch nearby potholes", e);
          }
        },
        () => {
          setLocationPerm('denied');
          toast.warning('Location access denied. Some features restricted.', { position: 'top-center' });
        }
      );
    }
  }, []);

  const modules = [
    {
      title: 'Transport System',
      description: 'Report or track delays for buses, metros, cabs, and road issues.',
      icon: <Bus size={48} />,
      path: '/transport',
      color: 'linear-gradient(135deg, #3b82f6, #60a5fa)',
    },
    {
      title: 'Public Utilities',
      description: 'Report issues regarding streetlights, electricity, and sewage.',
      icon: <Lightbulb size={48} />,
      path: '/utilities',
      color: 'linear-gradient(135deg, #f59e0b, #fbbf24)',
    },
    {
      title: 'Women Safety',
      description: 'SOS Emergency, Dummy Cab tracking, and Safety assistance.',
      icon: <ShieldAlert size={48} />,
      path: '/women-safety',
      color: 'linear-gradient(135deg, #ef4444, #b91c1c)',
    }
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', color: 'var(--primary-color)' }}>Welcome back, User!</h1>
          <p style={{ color: 'var(--text-muted)' }}>Here is an overview of city civic services.</p>
        </div>
        {locationPerm && (
          <div className="glass-panel" style={{ padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            {locationPerm === 'granted' ? (
              <><MapPin size={16} color="var(--success-color)" /> <span style={{ fontSize: '0.875rem' }}>Location Active</span></>
            ) : (
              <><AlertTriangle size={16} color="var(--warning-color)" /> <span style={{ fontSize: '0.875rem' }}>Location Disabled</span></>
            )}
          </div>
        )}
      </div>

      {nearbyPotholes && (
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="glass-card" style={{ marginBottom: '32px', padding: '24px', borderLeft: `6px solid ${nearbyPotholes.color}` }}>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Activity color={nearbyPotholes.color} /> Nearby Road Safety (500m)
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px' }}>
            <div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '4px' }}>Potholes Detected</p>
              <h3 style={{ fontSize: '1.75rem', margin: 0, color: nearbyPotholes.color }}>{nearbyPotholes.total}</h3>
            </div>
            <div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '4px' }}>Avg Severity</p>
              <h3 style={{ fontSize: '1.25rem', margin: 0, textTransform: 'capitalize', color: 'var(--text-main)' }}>{nearbyPotholes.severity}</h3>
            </div>
            <div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '4px' }}>Area Status</p>
              <h3 style={{ fontSize: '1.25rem', margin: 0, textTransform: 'uppercase', color: nearbyPotholes.color }}>{nearbyPotholes.area_status}</h3>
            </div>
            <div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '4px' }}>Last Updated</p>
              <h3 style={{ fontSize: '1.25rem', margin: 0, color: 'var(--text-main)' }}>{nearbyPotholes.timestamp}</h3>
            </div>
          </div>
        </motion.div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
        {modules.map((mod, i) => (
          <motion.div
            key={mod.title}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: i * 0.1 }}
          >
            <Link to={mod.path} style={{ display: 'block', textDecoration: 'none' }}>
              <div className="glass-card" style={{ padding: '32px', height: '100%', display: 'flex', flexDirection: 'column' }}>
                <div style={{ background: mod.color, width: '80px', height: '80px', borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', marginBottom: '24px', boxShadow: '0 8px 16px rgba(0,0,0,0.1)' }}>
                  {mod.icon}
                </div>
                <h2 style={{ fontSize: '1.5rem', marginBottom: '12px', color: 'var(--text-main)' }}>{mod.title}</h2>
                <p style={{ color: 'var(--text-muted)', flex: 1, marginBottom: '24px' }}>{mod.description}</p>
                <div style={{ display: 'flex', alignItems: 'center', color: 'var(--primary-color)', fontWeight: 600 }}>
                  Open Module &rarr;
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

export default Dashboard;
