import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import TransportSector from '../components/modules/TransportSector';
import PublicUtilities from '../components/modules/PublicUtilities';
import WomenSafety from '../components/modules/WomenSafety';
import AIAssistant from '../components/modules/AIAssistant';

const Dashboard = () => {
  const [activeModule, setActiveModule] = useState('transport'); // transport, utilities, safety, ai

  const renderModule = () => {
    switch(activeModule) {
      case 'transport': return <TransportSector />;
      case 'utilities': return <PublicUtilities />;
      case 'safety': return <WomenSafety />;
      case 'ai': return <AIAssistant />;
      default: return <TransportSector />;
    }
  };

  return (
    <div className="flex h-screen bg-black text-white overflow-hidden font-sans">
      <Sidebar activeModule={activeModule} setActiveModule={setActiveModule} />
      
      <main className="flex-1 relative overflow-y-auto custom-scrollbar p-6 lg:p-12 relative bg-gradient-to-br from-[#050505] to-[#111]">
         {/* Subtle background grid pattern */}
         <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '30px 30px' }}></div>
         
         <motion.div 
            key={activeModule}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
            className="relative z-10 w-full max-w-6xl mx-auto h-full"
         >
            {renderModule()}
         </motion.div>
      </main>
    </div>
  );
};

export default Dashboard;
