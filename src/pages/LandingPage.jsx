import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AuthModal from '../components/AuthModal';

const LandingPage = () => {
  const [showLogin, setShowLogin] = useState(false);

  useEffect(() => {
    // Show login modal after 3 seconds
    const timer = setTimeout(() => {
      setShowLogin(true);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="relative w-full h-screen overflow-hidden bg-brand-dark">
      {/* Background Video */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute top-0 left-0 w-full h-full object-cover z-0"
      >
        <source src="/video1.mp4" type="video/mp4" />
        Your browser does not support the video tag.
      </video>

      {/* Darkened Overlay */}
      <div className="absolute top-0 left-0 w-full h-full bg-black/60 z-10"></div>

      {/* Hero Content (shown until login shows) */}
      <div className="relative z-20 flex flex-col items-center justify-center h-full px-4 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.5, ease: "easeOut" }}
        >
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tighter text-white mb-4">
            TWIN <span className="text-brand-accent">CITY</span>
          </h1>
          <p className="text-lg md:text-2xl text-gray-300 font-light max-w-2xl mx-auto">
            Experience the future of urban mobility and safety.
          </p>
        </motion.div>
      </div>

      {/* Login Modal Popup */}
      <AnimatePresence>
        {showLogin && <AuthModal />}
      </AnimatePresence>
    </div>
  );
};

export default LandingPage;
