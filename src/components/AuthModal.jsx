import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Phone, Globe, ChevronRight, UserPlus, ShieldCheck, UserCircle, Briefcase } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AuthModal = () => {
  const [step, setStep] = useState('login'); // 'login', 'guardians'
  const [authMethod, setAuthMethod] = useState(''); // 'email', 'phone'
  const [role, setRole] = useState('user'); // 'user', 'admin'
  const navigate = useNavigate();
  const { setCurrentUser } = useAuth();
  
  // Guardian State
  const [guardians, setGuardians] = useState([{ name: '', phone: '' }]);

  const handleDummyAuth = (e) => {
    e.preventDefault();
    setCurrentUser({ uid: "dummy" + role, email: `${role}@example.com`, role });
    
    if (role === 'admin') {
      // Bypass guardian for admin and navigate
      navigate('/admin/dashboard');
    } else {
      setStep('guardians');
    }
  };

  const addGuardian = () => {
    if (guardians.length < 2) {
      setGuardians([...guardians, { name: '', phone: '' }]);
    }
  };

  const updateGuardian = (index, field, value) => {
    const newG = [...guardians];
    newG[index][field] = value;
    setGuardians(newG);
  };

  const handleFinish = (e) => {
    e.preventDefault();
    navigate('/city-selection');
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="absolute top-0 left-0 w-full h-full flex z-40 bg-black/40 backdrop-blur-sm"
    >
      {/* Click outside to close (Optional, usually we want forced auth here, left empty) */}
      <div className="flex-1"></div>

      {/* Side Panel */}
      <motion.div 
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 120 }}
        className="w-full max-w-md h-full bg-[#0a0a0a] border-l border-white/10 shadow-[-20px_0_40px_rgba(0,0,0,0.5)] flex flex-col relative"
      >
        <div className="absolute top-0 left-0 w-2 h-full bg-gradient-to-b from-brand-accent to-orange-500"></div>

        <div className="p-8 lg:p-10 flex-1 overflow-y-auto custom-scrollbar flex flex-col justify-center">
          {step === 'login' ? (
            <AnimatePresence mode="wait">
              <motion.div 
                key={role}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                {/* Role Switcher */}
                <div className="flex bg-black/50 p-1 rounded-xl mb-8 border border-white/10 w-max">
                  <button 
                    onClick={() => setRole('user')}
                    className={`px-6 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-colors ${role === 'user' ? 'bg-white/10 text-white shadow-lg' : 'text-gray-500 hover:text-white'}`}
                  >
                    <UserCircle size={16}/> Citizen
                  </button>
                  <button 
                    onClick={() => setRole('admin')}
                    className={`px-6 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-colors ${role === 'admin' ? 'bg-brand-accent/20 text-brand-accent shadow-[0_0_15px_rgba(239,68,68,0.2)] border border-brand-accent/30' : 'text-gray-500 hover:text-white'}`}
                  >
                    <Briefcase size={16}/> Control
                  </button>
                </div>

                <h2 className="text-4xl font-extrabold text-white mb-2 leading-none">
                  {role === 'user' ? 'Access Portal' : 'Admin Nexus'}
                </h2>
                <p className="text-gray-400 mb-8 font-light tracking-wide text-sm">
                  {role === 'user' ? 'Authenticate into the Twin City grid.' : 'Terminal access for city administration.'}
                </p>

                {!authMethod ? (
                  <div className="space-y-4">
                    <button 
                      onClick={() => setAuthMethod('email')}
                      className="w-full py-4 px-6 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl flex items-center gap-4 transition-all text-white font-medium group"
                    >
                      <Mail className="text-gray-400 group-hover:text-brand-accent transition-colors" />
                      Continue with Email
                    </button>
                    <button 
                      onClick={() => setAuthMethod('phone')}
                      className="w-full py-4 px-6 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl flex items-center gap-4 transition-all text-white font-medium group"
                    >
                      <Phone className="text-gray-400 group-hover:text-brand-accent transition-colors" />
                      Phone Number (OTP)
                    </button>

                    <div className="flex items-center gap-4 my-6 opacity-30">
                      <div className="flex-1 h-px bg-white"></div>
                      <span className="text-xs uppercase tracking-widest text-white">OR</span>
                      <div className="flex-1 h-px bg-white"></div>
                    </div>

                    <button 
                      onClick={handleDummyAuth}
                      className="w-full py-4 px-6 bg-brand-blue/5 hover:bg-brand-blue/10 border border-brand-blue/20 rounded-xl flex items-center justify-center gap-3 transition-all text-white font-bold"
                    >
                      <Globe className="text-brand-blue" />
                      Continue with Google
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleDummyAuth} className="space-y-5">
                    <button type="button" onClick={() => setAuthMethod('')} className="text-brand-accent text-sm mb-2 hover:underline inline-block items-center gap-1">← Back to methods</button>
                    {authMethod === 'email' ? (
                      <>
                        <input type="email" placeholder="Email Address" required className="w-full bg-black/40 border border-white/10 rounded-xl px-5 py-4 text-white focus:outline-none focus:border-brand-accent transition-colors placeholder:text-gray-600" />
                        <input type="password" placeholder="Password" required className="w-full bg-black/40 border border-white/10 rounded-xl px-5 py-4 text-white focus:outline-none focus:border-brand-accent transition-colors placeholder:text-gray-600" />
                      </>
                    ) : (
                      <>
                        <input type="tel" placeholder="Phone Number" required className="w-full bg-black/40 border border-white/10 rounded-xl px-5 py-4 text-white focus:outline-none focus:border-brand-accent transition-colors placeholder:text-gray-600" />
                        <input type="text" placeholder="Enter OTP" className="w-full bg-black/40 border border-white/10 rounded-xl px-5 py-4 text-white focus:outline-none focus:border-brand-accent transition-colors placeholder:text-gray-600" />
                      </>
                    )}
                    <button type="submit" className={`w-full py-4 mt-6 ${role === 'admin' ? 'bg-brand-accent hover:bg-red-600 text-white' : 'bg-white hover:bg-gray-200 text-black'} rounded-xl font-bold flex items-center justify-center gap-2 transition-all group`}>
                      {role === 'admin' ? 'Initialize Admin Link' : 'Secure Connection'} <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                  </form>
                )}
              </motion.div>
            </AnimatePresence>
          ) : (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <ShieldCheck className="text-brand-accent" size={32} />
                  <h2 className="text-3xl font-bold text-white tracking-tight">Safety Network</h2>
                </div>
                <p className="text-gray-400 font-light text-sm mb-8">Establish emergency contacts for automated SOS protocols. Minimum 1 required.</p>
              </div>

              <form onSubmit={handleFinish} className="space-y-6">
                {guardians.map((g, i) => (
                  <div key={i} className="p-5 bg-white/5 border border-white/10 rounded-2xl space-y-4 focus-within:border-brand-accent/50 transition-colors">
                    <h3 className="text-xs uppercase text-brand-accent tracking-widest font-bold">Priority Contact {i + 1}</h3>
                    <input value={g.name} onChange={(e) => updateGuardian(i, 'name', e.target.value)} type="text" placeholder="Full Legal Name" required className="w-full bg-transparent border-b border-white/10 px-1 py-2 text-white focus:outline-none focus:border-white transition-colors" />
                    <input value={g.phone} onChange={(e) => updateGuardian(i, 'phone', e.target.value)} type="tel" placeholder="Direct Number" required className="w-full bg-transparent border-b border-white/10 px-1 py-2 text-white focus:outline-none focus:border-white transition-colors" />
                  </div>
                ))}

                {guardians.length < 2 && (
                  <button type="button" onClick={addGuardian} className="text-brand-accent text-sm font-semibold flex items-center gap-2 hover:text-red-400 transition-colors py-2">
                    <UserPlus size={16} /> Add secondary contact
                  </button>
                )}

                <button type="submit" className="w-full py-4 mt-8 bg-brand-accent hover:bg-red-600 text-white shadow-[0_0_20px_rgba(239,68,68,0.3)] rounded-xl font-bold flex items-center justify-center gap-2 transition-all">
                  Enter Telemetry Grid
                </button>
              </form>
            </motion.div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

export default AuthModal;
