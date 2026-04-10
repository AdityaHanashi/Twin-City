import React from 'react';
import { LayoutDashboard, AlertCircle, ShieldAlert, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const AdminSidebar = ({ activeTab, setActiveTab }) => {
  const navigate = useNavigate();
  const { setCurrentUser } = useAuth();

  const menuItems = [
    { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
    { id: 'issues', label: 'Transport & Utilities', icon: AlertCircle },
    { id: 'safety', label: 'Women Safety Alerts', icon: ShieldAlert, alert: true },
  ];

  const handleLogout = () => {
    setCurrentUser(null);
    navigate('/');
  };

  return (
    <aside className="w-64 bg-black border-r border-white/10 h-full flex flex-col pt-8 pb-4 relative z-20">
      <div className="px-6 mb-10">
        <h2 className="text-xl font-black tracking-tighter text-white">
          SYS <span className="text-brand-accent">ADMIN</span>
        </h2>
        <p className="text-[10px] text-gray-500 mt-1 uppercase tracking-widest font-mono">Central Authority</p>
      </div>

      <nav className="flex-1 px-4 space-y-3">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl text-sm font-bold transition-all ${
              activeTab === item.id 
                ? 'bg-brand-accent/10 text-brand-accent border border-brand-accent/30 shadow-[0_0_15px_rgba(239,68,68,0.1)]'
                : 'bg-white/5 text-gray-300 border border-white/5 hover:bg-white/10'
            }`}
          >
            <div className="flex items-center gap-3">
              <item.icon size={18} className={activeTab === item.id ? 'text-brand-accent' : 'text-gray-500'} />
              {item.label}
            </div>
            {item.alert && (
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
              </span>
            )}
          </button>
        ))}
      </nav>

      <div className="px-4 mt-auto">
        <button 
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold text-gray-400 hover:bg-red-500/10 hover:text-red-500 transition-colors"
        >
          <LogOut size={16} /> End Session
        </button>
      </div>
    </aside>
  );
};

export default AdminSidebar;
