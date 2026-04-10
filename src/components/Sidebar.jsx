import React from 'react';
import { Bus, Lightbulb, ShieldAlert, Bot, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ activeModule, setActiveModule }) => {
  const navigate = useNavigate();
  const { setCurrentUser } = useAuth();

  const menuItems = [
    { id: 'transport', label: 'Transport Sector', icon: Bus },
    { id: 'utilities', label: 'Public Utilities', icon: Lightbulb },
    { id: 'safety', label: 'Women Safety', icon: ShieldAlert, highlight: true },
    { id: 'ai', label: 'AI Assistant', icon: Bot },
  ];

  const handleLogout = () => {
    setCurrentUser(null);
    navigate('/');
  };

  return (
    <aside className="w-64 bg-[#0a0a0a] border-r border-white/10 h-full flex flex-col pt-8 pb-4 relative z-20 shadow-[5px_0_25px_rgba(0,0,0,0.5)]">
      <div className="px-6 mb-10">
        <h2 className="text-2xl font-black tracking-tighter text-white">
          TWIN <span className="text-brand-accent">CITY</span>
        </h2>
        <p className="text-xs text-gray-500 mt-1 uppercase tracking-widest">City Grid Active</p>
      </div>

      <nav className="flex-1 px-4 space-y-2">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveModule(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-4 rounded-xl text-sm font-bold transition-all relative overflow-hidden ${
              activeModule === item.id 
                ? item.highlight 
                  ? 'bg-brand-accent/20 text-brand-accent border border-brand-accent/50 shadow-[0_0_15px_rgba(239,68,68,0.2)]'
                  : 'bg-white/10 text-white border border-white/20'
                : 'text-gray-400 hover:bg-white/5 hover:text-white border border-transparent'
            }`}
          >
            {activeModule === item.id && (
              <div className={`absolute top-0 left-0 w-1 h-full ${item.highlight ? 'bg-brand-accent' : 'bg-white'}`}></div>
            )}
            <item.icon size={20} className={activeModule === item.id && item.highlight ? 'animate-pulse text-brand-accent' : ''} />
            {item.label}
          </button>
        ))}
      </nav>

      <div className="px-4 mt-auto">
        <button 
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold text-gray-400 hover:bg-white/5 hover:text-white transition-colors"
        >
          <LogOut size={16} /> Disconnect
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
