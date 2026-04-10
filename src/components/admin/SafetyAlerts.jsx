import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, Crosshair } from 'lucide-react';

const SafetyAlerts = ({ alerts, resolveAlert }) => {
  const activeAlerts = alerts.filter(a => a.status === 'active');

  return (
    <div className="flex flex-col h-full">
      <div className="mb-8">
        <div className="flex items-center gap-4">
          <h1 className="text-3xl font-bold mb-2">SOS Alert Tracking</h1>
          {activeAlerts.length > 0 && (
            <span className="px-3 py-1 bg-red-600 rounded-full text-[10px] font-black uppercase tracking-widest animate-pulse border border-red-400 shadow-[0_0_15px_rgba(220,38,38,0.6)]">Critical</span>
          )}
        </div>
        <p className="text-gray-400 font-light text-sm">High-priority emergency monitoring and dispatch.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 relative">
        <AnimatePresence>
          {activeAlerts.length === 0 && (
             <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               className="col-span-1 lg:col-span-2 text-center py-32 text-gray-500 flex flex-col items-center justify-center font-light border border-dashed border-white/10 rounded-2xl"
             >
                <ShieldCheck size={64} className="text-green-500/20 mb-4" />
                Zero active SOS beacons. Citizens are secure.
             </motion.div>
          )}

          {activeAlerts.map(alert => (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, height: 0, marginBottom: 0 }}
              layout
              className="bg-red-950/20 border border-red-500/40 rounded-2xl p-6 relative overflow-hidden shadow-[0_0_30px_rgba(220,38,38,0.1)]"
            >
              <div className="absolute top-0 left-0 w-full h-1 bg-red-600 animate-pulse"></div>
              
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-xl font-black text-white">{alert.user}</h3>
                  <p className="text-sm font-mono text-gray-400 mt-1">{alert.phone}</p>
                </div>
                <div className="bg-red-500/20 border border-red-500 text-red-500 font-mono text-xs font-bold px-3 py-1.5 rounded-lg shadow-[0_0_10px_rgba(239,68,68,0.5)]">
                  {alert.id}
                </div>
              </div>

              <div className="bg-black/50 rounded-xl p-4 border border-white/5 space-y-3 mb-6 relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 bg-[url('https://maps.googleapis.com/maps/api/staticmap?center=28.6139,77.2090&zoom=14&size=400x200&maptype=roadmap&style=feature:all|element:labels|visibility:off&style=feature:all|element:geometry|color:0x111111')] bg-cover mix-blend-screen pointer-events-none grayscale"></div>
                <div className="relative z-10">
                   <div className="flex items-center gap-2 text-xs text-gray-400 uppercase tracking-widest font-semibold mb-1">
                     <Crosshair size={14} className="text-brand-accent"/> Detected Location
                   </div>
                   <p className="text-base text-white font-medium">{alert.location}</p>
                   <p className="text-xs font-mono text-brand-accent mt-1">COORD: {alert.coords}</p>
                </div>
              </div>

              <div className="flex items-center justify-between">
                 <div className="text-xs text-gray-500 font-mono">Triggered: {alert.time}</div>
                 <button 
                    onClick={() => resolveAlert(alert.id)}
                    className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition-all inline-flex items-center gap-2"
                  >
                    RESOLVE & STAND DOWN
                  </button>
              </div>

            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default SafetyAlerts;
