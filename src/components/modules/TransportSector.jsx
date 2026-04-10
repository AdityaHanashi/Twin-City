import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Bus, Car, CarFront, Radio, Activity, Search } from 'lucide-react';

const TransportSector = () => {
  const [tab, setTab] = useState('track'); // 'track', 'report'
  const [search, setSearch] = useState('');

  const modes = [
    { id: 'bus', icon: Bus, label: 'City Bus' },
    { id: 'cab', icon: Car, label: 'Smart Cab' },
    { id: 'auto', icon: CarFront, label: 'E-Auto' }
  ];

  return (
    <div className="h-full flex flex-col">
      <div className="mb-8">
        <h1 className="text-4xl font-extrabold mb-2">Transport Sector</h1>
        <p className="text-gray-400 font-light">Real-time transit telemetry and anomaly reporting.</p>
      </div>

      <div className="flex gap-4 mb-6 bg-black/40 p-1.5 rounded-xl border border-white/5 w-max">
        <button 
          onClick={() => setTab('track')}
          className={`px-6 py-2.5 rounded-lg text-sm font-bold transition-colors ${tab === 'track' ? 'bg-white/10 text-white shadow-lg' : 'text-gray-500 hover:text-gray-300'}`}
        >
          Live Tracking
        </button>
        <button 
          onClick={() => setTab('report')}
          className={`px-6 py-2.5 rounded-lg text-sm font-bold transition-colors ${tab === 'report' ? 'bg-brand-accent/20 text-brand-accent shadow-lg border border-brand-accent/30' : 'text-gray-500 hover:text-gray-300'}`}
        >
          Report Delay/Issue
        </button>
      </div>

      {tab === 'track' ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex-1 space-y-6">
          <div className="grid grid-cols-3 gap-4">
            {modes.map(mode => (
              <div key={mode.id} className="bg-black/30 border border-white/10 p-4 rounded-2xl flex items-center gap-4 hover:bg-white/5 cursor-pointer transition-all">
                <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center flex-shrink-0">
                  <mode.icon className="text-brand-blue" />
                </div>
                <div>
                  <h3 className="font-bold">{mode.label}</h3>
                  <div className="flex items-center gap-2 text-xs text-green-400 mt-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"></div> Active
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="w-full h-96 bg-black/50 border border-white/10 rounded-2xl relative overflow-hidden flex items-center justify-center">
            {/* Dummy Map UI */}
            <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(#3b82f6 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
            <div className="relative text-center">
              <Activity className="mx-auto text-brand-blue mb-4 opacity-50" size={48} />
              <p className="text-gray-400 uppercase tracking-widest font-semibold text-sm">Selecting a mode will render active transit nodes here</p>
            </div>
          </div>
        </motion.div>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-2xl bg-black/40 border border-white/10 p-6 rounded-2xl">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2"><Radio className="text-brand-accent" /> Network Report</h2>
          <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
            <select className="w-full bg-black/50 border border-white/10 rounded-xl p-4 text-white focus:outline-none focus:border-brand-accent">
              <option value="">Select Transit Mode</option>
              <option value="bus">City Bus</option>
              <option value="cab">Smart Cab</option>
              <option value="auto">E-Auto</option>
            </select>
            <input type="text" placeholder="Route Number or Vehicle ID" className="w-full bg-black/50 border border-white/10 rounded-xl p-4 text-white focus:outline-none focus:border-brand-accent" />
            <textarea placeholder="Describe the delay or incident..." rows="4" className="w-full bg-black/50 border border-white/10 rounded-xl p-4 text-white focus:outline-none focus:border-brand-accent resize-none"></textarea>
            <button className="py-4 px-8 bg-brand-accent hover:bg-red-600 rounded-xl font-bold transition-colors w-full">
              Submit Telemetry
            </button>
          </form>
        </motion.div>
      )}
    </div>
  );
};

export default TransportSector;
