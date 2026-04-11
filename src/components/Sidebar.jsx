import { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Home, Bus, Lightbulb, MapPin, Activity, ShieldAlert, LogOut } from 'lucide-react';
import { motion } from 'framer-motion';
import { auth, GOOGLE_MAPS_API_KEY } from '../firebase';
import { signOut } from 'firebase/auth';
import { toast } from 'react-toastify';
import { useJsApiLoader, GoogleMap, Marker } from '@react-google-maps/api';

const cityCoords = {
  Bangalore: { lat: 12.9716, lng: 77.5946 },
  Mysore: { lat: 12.2958, lng: 76.6394 },
  Hubli: { lat: 15.3647, lng: 75.1240 },
  Dharwad: { lat: 15.4589, lng: 75.0078 },
  Goa: { lat: 15.2993, lng: 74.1240 },
  Chennai: { lat: 13.0827, lng: 80.2707 },
  Kerala: { lat: 10.8505, lng: 76.2711 },
  Telangana: { lat: 18.1124, lng: 79.0193 },
  Mumbai: { lat: 19.0760, lng: 72.8777 }
};

const libraries = ['places'];

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isAdmin = location.pathname.includes('/admin');

  const [activeCity, setActiveCity] = useState('Bangalore');

  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: GOOGLE_MAPS_API_KEY,
    libraries
  });

  const navItems = isAdmin ? [
    { name: 'Admin Dashboard', path: '/admin', icon: <ShieldAlert size={20} /> },
  ] : [
    { name: 'Dashboard', path: '/dashboard', icon: <Home size={20} /> },
    { name: 'Transport System', path: '/transport', icon: <Bus size={20} /> },
    { name: 'Public Utilities', path: '/utilities', icon: <Lightbulb size={20} /> },
    { name: 'Women Safety', path: '/women-safety', icon: <ShieldAlert size={20} /> },
  ];

  const cities = ['Bangalore', 'Mysore', 'Hubli', 'Dharwad', 'Goa', 'Chennai', 'Kerala', 'Telangana', 'Mumbai'];

  return (
    <div className="glass-panel" style={{ width: '280px', margin: '16px 0 16px 16px', display: 'flex', flexDirection: 'column', height: 'calc(100vh - 32px)', overflowY: 'auto' }}>
      <div style={{ padding: '24px', borderBottom: '1px solid var(--glass-border)' }}>
        <h2 style={{ fontSize: '1.5rem', color: 'var(--primary-color)', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Activity size={24} />
          Menu
        </h2>
      </div>

      <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '12px 16px',
              borderRadius: '8px',
              fontWeight: 500,
              background: isActive ? 'rgba(79, 70, 229, 0.1)' : 'transparent',
              color: isActive ? 'var(--primary-color)' : 'var(--text-main)',
              transition: 'all 0.2s ease',
            })}
          >
            {item.icon}
            {item.name}
          </NavLink>
        ))}

        {!isAdmin && (
          <div style={{ marginTop: 'auto', paddingTop: '20px' }}>
            <h3 style={{ fontSize: '0.875rem', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '12px', paddingLeft: '8px' }}>
              Service Areas
            </h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {cities.map(city => (
                <span 
                  key={city} 
                  onClick={() => setActiveCity(city)}
                  style={{ 
                    cursor: 'pointer',
                    fontSize: '0.75rem', 
                    padding: '6px 10px', 
                    background: activeCity === city ? 'var(--primary-color)' : 'rgba(0,0,0,0.05)', 
                    color: activeCity === city ? '#fff' : 'var(--text-muted)',
                    borderRadius: '12px', 
                    transition: 'all 0.2s'
                  }}>
                  {city}
                </span>
              ))}
            </div>

            <div className="glass-card" style={{ marginTop: '20px', padding: '16px', position: 'relative', overflow: 'hidden' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                <MapPin size={16} color="var(--primary-color)" />
                <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>Live Tracking: {activeCity}</span>
              </div>
              <div style={{ height: '120px', background: '#e5e7eb', borderRadius: '8px', position: 'relative', overflow: 'hidden' }}>
                {isLoaded ? (
                  <GoogleMap 
                    mapContainerStyle={{ width: '100%', height: '100%' }} 
                    center={cityCoords[activeCity]} 
                    zoom={10} 
                    options={{ disableDefaultUI: true, zoomControl: false, mapTypeControl: false, streetViewControl: false }}
                  >
                    <Marker position={cityCoords[activeCity]} />
                  </GoogleMap>
                ) : (
                  <div style={{ position: 'absolute', inset: 0, opacity: 0.5, backgroundImage: 'radial-gradient(#9ca3af 1px, transparent 1px)', backgroundSize: '10px 10px' }} />
                )}
              </div>
            </div>
          </div>
        )}

        <button
          onClick={async () => {
            try {
              await signOut(auth);
              toast.success('Successfully logged out');
              navigate('/');
            } catch (error) {
              toast.error('Logout failed: ' + error.message);
            }
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '12px 16px',
            marginTop: isAdmin ? 'auto' : '20px',
            borderRadius: '8px',
            fontWeight: 500,
            background: 'transparent',
            color: 'var(--danger-color)',
            border: 'none',
            cursor: 'pointer',
            width: '100%',
            textAlign: 'left',
            transition: 'all 0.2s ease',
          }}
          onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)'}
          onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
        >
          <LogOut size={20} />
          Logout
        </button>

      </div>
    </div>
  );
};

export default Sidebar;
