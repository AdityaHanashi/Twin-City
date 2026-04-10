import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { MapPin, ChevronRight } from 'lucide-react';

const states = [
  "Maharashtra", "Karnataka", "Delhi", "Gujarat", 
  "Tamil Nadu", "Telangana", "West Bengal", "Uttar Pradesh", 
  "Rajasthan", "Kerala"
];

const citiesByState = {
  "Maharashtra": ["Mumbai", "Pune", "Nagpur"],
  "Karnataka": ["Bengaluru", "Mysore"],
  "Delhi": ["New Delhi"],
  "Gujarat": ["Ahmedabad", "Surat"],
  "Tamil Nadu": ["Chennai", "Coimbatore"],
  "Telangana": ["Hyderabad", "Warangal"],
  "West Bengal": ["Kolkata", "Darjeeling"],
  "Uttar Pradesh": ["Lucknow", "Noida", "Agra"],
  "Rajasthan": ["Jaipur", "Udaipur"],
  "Kerala": ["Kochi", "Trivandrum"]
};

// Flatten cities for direct selection if state is not chosen
const allCities = Object.values(citiesByState).flat();

const CitySelection = () => {
  const [selectedState, setSelectedState] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const navigate = useNavigate();

  const handleCitySelect = (city) => {
    setSelectedCity(city);
  };

  const handleEnterCity = () => {
    if (selectedCity) {
      navigate('/dashboard');
    }
  };

  return (
    <div className="flex w-full h-screen bg-brand-dark text-white overflow-hidden">
      {/* Left Area: Selection Form */}
      <motion.div 
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8 }}
        className="w-full lg:w-1/2 p-8 lg:p-16 flex flex-col justify-center relative z-10"
      >
        <div className="max-w-md w-full mx-auto space-y-8">
          <div>
            <h1 className="text-4xl font-black tracking-tight mb-2 flex items-center gap-3">
              <MapPin className="text-brand-accent" size={36} />
              Select Your <span className="text-brand-accent">City</span>
            </h1>
            <p className="text-gray-400 font-light">
              Connect to the local grid network for personalized AI transit insights.
            </p>
          </div>

          <div className="space-y-6">
            {/* State Selection */}
            <div>
              <label className="block text-sm text-gray-400 uppercase tracking-wider mb-2 font-semibold">State / Region</label>
              <select 
                value={selectedState} 
                onChange={(e) => {
                  setSelectedState(e.target.value);
                  setSelectedCity('');
                }}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-4 text-white focus:outline-none focus:border-brand-accent transition-colors appearance-none cursor-pointer"
              >
                <option value="">-- Choose State --</option>
                {states.map(state => (
                  <option key={state} value={state}>{state}</option>
                ))}
              </select>
            </div>

            {/* City Selection */}
            <motion.div
              initial={false}
              animate={{ opacity: selectedState ? 1 : 0.5 }}
            >
              <label className="block text-sm text-gray-400 uppercase tracking-wider mb-2 font-semibold">Grid Node (City)</label>
              <div className="grid grid-cols-2 gap-3 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                {(selectedState ? citiesByState[selectedState] : allCities.slice(0, 8)).map(city => (
                  <button
                    key={city}
                    onClick={() => handleCitySelect(city)}
                    className={`py-3 px-4 rounded-xl text-left font-medium transition-all border ${
                      selectedCity === city 
                        ? 'bg-brand-accent/20 border-brand-accent text-brand-accent shadow-[0_0_15px_rgba(239,68,68,0.3)]' 
                        : 'bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/20'
                    }`}
                  >
                    {city}
                  </button>
                ))}
              </div>
            </motion.div>
          </div>

          <AnimatePresence>
            {selectedCity && (
              <motion.button
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                onClick={handleEnterCity}
                className="w-full py-4 bg-brand-accent hover:bg-red-600 rounded-xl text-white font-bold flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(239,68,68,0.4)] transition-all group mt-8"
              >
                Enter {selectedCity} <ChevronRight className="group-hover:translate-x-1 transition-transform" />
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Right Area: Video Preview */}
      <motion.div 
        initial={{ opacity: 0, scale: 1.05 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.2 }}
        className="hidden lg:block w-1/2 relative bg-black"
      >
        <AnimatePresence mode="wait">
          {selectedCity ? (
            <motion.video
              key="video2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              autoPlay
              loop
              muted
              playsInline
              className="absolute top-0 left-0 w-full h-full object-cover opacity-80"
            >
              <source src="/video2.mp4" type="video/mp4" />
            </motion.video>
          ) : (
            <motion.div
              key="placeholder"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute top-0 left-0 w-full h-full flex flex-col items-center justify-center border-l border-white/10 bg-black/80"
            >
              <MapPin className="text-gray-600 mb-4" size={64} />
              <p className="text-gray-500 font-light tracking-wide uppercase">Select a node to view telemetry</p>
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* Holographic overlay effects */}
        {selectedCity && (
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-10 left-10 text-brand-accent font-mono text-xs opacity-70">
              <p>COORD: {Math.random().toFixed(4)} N, {Math.random().toFixed(4)} E</p>
              <p>STATUS: ONLINE</p>
              <p>TRAFFIC: NOMINAL</p>
            </div>
            <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-brand-dark to-transparent"></div>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default CitySelection;
