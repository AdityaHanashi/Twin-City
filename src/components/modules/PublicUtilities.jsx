import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Trash2, AlertTriangle, Hammer, Lightbulb } from 'lucide-react';

const PublicUtilities = () => {
  const [tab, setTab] = useState('report'); 
  const categories = [
    { id: 'lights', icon: Lightbulb, label: 'Street Lights' },
    { id: 'garbage', icon: Trash2, label: 'Garbage Dumping' },
    { id: 'infra', icon: Hammer, label: 'Infrastructure Damage' }
  ];

  return (
    <div className="h-full flex flex-col">
      <div className="mb-8">
        <h1 className="text-4xl font-extrabold mb-2">Public Utilities</h1>
        <p className="text-gray-400 font-light">Civic anomaly reporting and rectification tracking.</p>
      </div>

      <div className="flex gap-4 mb-6 bg-black/40 p-1.5 rounded-xl border border-white/5 w-max">
        <button 
          onClick={() => setTab('report')}
          className={`px-6 py-2.5 rounded-lg text-sm font-bold transition-colors ${tab === 'report' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30 shadow-lg' : 'text-gray-500 hover:text-gray-300'}`}
        >
          Lodge Report
        </button>
        <button 
          onClick={() => setTab('track')}
          className={`px-6 py-2.5 rounded-lg text-sm font-bold transition-colors ${tab === 'track' ? 'bg-white/10 text-white shadow-lg' : 'text-gray-500 hover:text-gray-300'}`}
        >
          Track Status
        </button>
      </div>

      {tab === 'report' ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col lg:flex-row gap-8">
          <div className="lg:w-2/3 bg-black/40 border border-white/10 p-6 rounded-2xl">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2"><AlertTriangle className="text-orange-400" /> Issue Details</h2>
            <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
               <div className="grid grid-cols-3 gap-3 mb-4">
                 {categories.map(cat => (
                   <div key={cat.id} className="bg-white/5 border border-white/10 rounded-xl p-3 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-white/10 hover:border-orange-500/50 transition-colors text-center">
                     <cat.icon className="text-gray-400" size={20} />
                     <span className="text-xs font-semibold">{cat.label}</span>
                   </div>
                 ))}
               </div>
              <input type="text" placeholder="Location Coordinates / Landmark" className="w-full bg-black/50 border border-white/10 rounded-xl p-4 text-white focus:outline-none focus:border-orange-500" />
              <div className="flex items-center justify-center w-full">
                  <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-white/20 rounded-xl cursor-pointer bg-black/20 hover:bg-black/40 hover:border-orange-500/50 transition-colors">
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                          <p className="mb-2 text-sm text-gray-400"><span className="font-semibold text-orange-400">Click to upload</span> image evidence</p>
                      </div>
                      <input id="dropzone-file" type="file" className="hidden" />
                  </label>
              </div>
              <button className="py-4 px-8 bg-orange-600 hover:bg-orange-700 rounded-xl font-bold transition-colors w-full mt-2">
                Submit Anomaly Report
              </button>
            </form>
          </div>
        </motion.div>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-black/30 border border-white/10 rounded-2xl overflow-hidden max-w-4xl">
           <div className="p-4 bg-white/5 border-b border-white/10 grid grid-cols-4 font-bold text-sm text-gray-400">
             <div>TICKET ID</div>
             <div>CATEGORY</div>
             <div>STATUS</div>
             <div>ETA</div>
           </div>
           
           {/* Dummy Records */}
           {[1, 2].map(i => (
             <div key={i} className="p-4 border-b border-white/5 grid grid-cols-4 items-center text-sm">
                <div className="font-mono text-white">#SYS-88{i}9</div>
                <div className="flex items-center gap-2"><Lightbulb size={16} className="text-gray-500"/> Street Light</div>
                <div><span className="bg-yellow-500/20 text-yellow-400 px-3 py-1 rounded-full text-xs font-bold border border-yellow-500/20">IN PROGRESS</span></div>
                <div className="text-gray-400">48 Hours</div>
             </div>
           ))}
        </motion.div>
      )}
    </div>
  );
};

export default PublicUtilities;
