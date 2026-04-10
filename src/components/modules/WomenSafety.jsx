import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, Map as MapIcon, LocateFixed } from 'lucide-react';
import BotChat from '../BotChat';

const WomenSafety = () => {
  const [sosActive, setSosActive] = useState(false);
  const [messages, setMessages] = useState([]);
  const [showMap, setShowMap] = useState(false);

  const suggestions = [
    "Share my location to guardian",
    "Share my location to nearby patrol",
    "Book me a cab",
    "Find safest route"
  ];

  const handleSOS = () => {
    setSosActive(true);
    // Auto-hide alert after 5s for demo
    setTimeout(() => setSosActive(false), 5000);
  };

  const processBotResponse = (query) => {
    const defaultResponse = "Action noted. Broadcasting to localized grid.";
    let response = defaultResponse;

    if (query.toLowerCase().includes("share location")) {
      response = "Location acquired. Coordinates dispatched to active guardians and local authorities.";
    } else if (query.toLowerCase().includes("book cab")) {
      response = "Cab requested via SafeTransit network. ETA: 3 Minutes. Registration: MH-01-AB-1234. Tracking strictly enforced.";
    } else if (query.toLowerCase().includes("safest route") || query.toLowerCase().includes("find route")) {
      response = "Calculating predictive safety index for routes. Rendering Google Maps integration...";
      setShowMap(true);
    }

    setTimeout(() => {
      setMessages(prev => [...prev, { sender: 'bot', content: response }]);
    }, 600);
  };

  const handleSendMessage = (text) => {
    setMessages(prev => [...prev, { sender: 'user', content: text }]);
    processBotResponse(text);
  };

  const handleSuggestion = (sug) => {
    handleSendMessage(sug);
  };

  return (
    <div className="h-full flex flex-col pt-4">
      <div className="flex flex-col lg:flex-row gap-6 mb-6 h-full">
        
        {/* Left Side: SOS & Map */}
        <div className="w-full lg:w-[45%] flex flex-col gap-6">
          <motion.div 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleSOS}
            className={`w-full bg-gradient-to-r from-red-600 to-red-800 rounded-3xl p-8 flex flex-col items-center justify-center cursor-pointer relative overflow-hidden transition-all shadow-[0_0_30px_rgba(220,38,38,0.3)] min-h-[200px] border border-red-500/50 ${sosActive ? 'animate-pulse' : ''}`}
          >
            {sosActive && (
              <div className="absolute inset-0 bg-white/20 animate-ping"></div>
            )}
            <ShieldAlert size={64} className="text-white mb-2" />
            <h2 className="text-3xl font-black text-white tracking-widest uppercase">SOS TRIGGER</h2>
            <p className="text-red-200 mt-2 font-medium">Instantly alert guardians & patrol</p>
          </motion.div>

          <AnimatePresence>
            {sosActive && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-red-500/10 border border-red-500/30 p-4 rounded-xl text-red-500 flex items-center gap-3 font-bold"
              >
                <LocateFixed className="animate-spin" />
                EMERGENCY OVERRIDE ACTIVE. TRANSMITTING TELEMETRY...
              </motion.div>
            )}
          </AnimatePresence>

          {/* Dummy Map Placeholder */}
          <AnimatePresence>
            {showMap && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex-1 bg-black/50 border border-white/20 rounded-3xl flex flex-col overflow-hidden relative"
                style={{ minHeight: '300px' }}
              >
                <div className="absolute inset-0 opacity-40 bg-[url('https://maps.googleapis.com/maps/api/staticmap?center=28.6139,77.2090&zoom=13&size=600x400&maptype=roadmap&style=feature:all|element:labels|visibility:off&style=feature:water|element:geometry|color:0x000000&style=feature:landscape|element:geometry|color:0x111111&style=feature:road|element:geometry|color:0x333333&style=feature:poi|visibility:off')] bg-cover bg-center mix-blend-screen grayscale"></div>
                
                {/* SVG Routes */}
                <svg className="absolute top-0 left-0 w-full h-full z-10 pointer-events-none stroke-current" viewBox="0 0 100 100" preserveAspectRatio="none">
                  {/* Safe Route (Green) */}
                  <polyline points="20,80 40,50 60,40 80,20" fill="none" stroke="#22c55e" strokeWidth="2" className="animate-[dash_3s_linear_infinite]" strokeDasharray="5" />
                  {/* Unsafe Route (Red) */}
                  <polyline points="20,80 30,60 70,60 80,20" fill="none" stroke="#ef4444" strokeWidth="1.5" strokeDasharray="3" opacity="0.6" />
                </svg>

                <div className="relative z-20 bg-black/60 backdrop-blur-sm p-4 border-b border-white/10 flex items-center gap-3">
                  <MapIcon className="text-green-400" />
                  <h3 className="font-bold text-sm uppercase tracking-widest text-green-400">Safe Route Generated</h3>
                  <button onClick={() => setShowMap(false)} className="ml-auto text-xs text-gray-400 hover:text-white">CLOSE MAP</button>
                </div>
                
                <div className="relative z-20 flex-1 p-4 flex items-end">
                   <div className="bg-black/80 backdrop-blur-md p-4 rounded-xl border border-white/10 text-xs w-full">
                     <p className="flex justify-between border-b border-white/5 pb-2 mb-2"><span className="text-gray-400">Status</span> <span className="text-green-400 font-bold">Recommended</span></p>
                     <p className="flex justify-between"><span className="text-gray-400">Patrol Presence</span> <span className="text-white">High (3 Units)</span></p>
                     <p className="flex text-[10px] text-gray-500 mt-2">* Red demarcates low-light / sparsely populated zones.</p>
                   </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Side: BotChat */}
        <div className="flex-1 min-h-[400px]">
          <BotChat 
            introMessage="Safety Protocol active. State your request or use the quick commands below."
            suggestions={suggestions}
            messages={messages}
            onSendMessage={handleSendMessage}
            onSuggestionClick={handleSuggestion}
          />
        </div>
      </div>
    </div>
  );
};

export default WomenSafety;
