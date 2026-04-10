import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminFooter from '../../components/admin/AdminFooter';
import Overview from '../../components/admin/Overview';
import IssueManager from '../../components/admin/IssueManager';
import SafetyAlerts from '../../components/admin/SafetyAlerts';

// Central Dummy State for Admin so markings sync across modules for demo
const initialIssues = [
  { id: '#TR-881', type: 'Transport', mode: 'City Bus', location: 'Ring Road, Sector 4', desc: 'Breakdown blocking left lane', time: '10:45 AM', status: 'active' },
  { id: 'PU-102', type: 'Utility', category: 'Street Lights', location: 'Main Ave Park', desc: 'Lights flickering across block', time: '11:10 AM', status: 'active' },
  { id: '#TR-904', type: 'Transport', mode: 'Smart Cab', location: 'Downtown Hub', desc: 'Overcharging complaint', time: '09:20 AM', status: 'resolved' },
  { id: 'PU-115', type: 'Utility', category: 'Garbage', location: 'East Market', desc: 'Illegal dumping', time: '01:15 PM', status: 'active' }
];

const initialAlerts = [
  { id: 'SOS-1001', user: 'Anita Sharma', phone: '+91 98765 43210', location: 'Metro Station Exit B', coords: '28.6139, 77.2090', time: '14:22 PM', status: 'active' },
  { id: 'SOS-0994', user: 'Priya Patel', phone: '+91 91234 56780', location: 'Industrial Area Phase 2', coords: '28.6200, 77.2000', time: '09:14 AM', status: 'resolved' }
];

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview'); // overview, issues, safety
  
  // Shared localized backend states
  const [issues, setIssues] = useState(initialIssues);
  const [alerts, setAlerts] = useState(initialAlerts);

  const resolveIssue = (id) => {
    setIssues(issues.map(iss => iss.id === id ? { ...iss, status: 'resolved' } : iss));
  };

  const resolveAlert = (id) => {
    setAlerts(alerts.map(alt => alt.id === id ? { ...alt, status: 'resolved' } : alt));
  };

  const currentView = () => {
    switch(activeTab) {
      case 'overview': return <Overview issues={issues} alerts={alerts} />;
      case 'issues': return <IssueManager issues={issues} resolveIssue={resolveIssue} />;
      case 'safety': return <SafetyAlerts alerts={alerts} resolveAlert={resolveAlert} />;
      default: return <Overview issues={issues} alerts={alerts} />;
    }
  };

  return (
    <div className="flex h-screen bg-[#050505] text-white overflow-hidden font-sans">
      <AdminSidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <div className="flex-1 flex flex-col relative h-full">
         {/* Grid Background */}
         <div className="absolute inset-0 opacity-[0.02] pointer-events-none z-0" style={{ backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
         
         <main className="flex-1 overflow-y-auto px-8 py-8 relative z-10 custom-scrollbar">
           <AnimatePresence mode="wait">
             <motion.div
               key={activeTab}
               initial={{ opacity: 0, y: 10 }}
               animate={{ opacity: 1, y: 0 }}
               exit={{ opacity: 0, y: -10 }}
               transition={{ duration: 0.3 }}
               className="max-w-6xl mx-auto h-full"
             >
               {currentView()}
             </motion.div>
           </AnimatePresence>
         </main>
         
         <AdminFooter />
      </div>
    </div>
  );
};

export default AdminDashboard;
