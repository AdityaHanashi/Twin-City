import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, UserPlus, Phone, Activity, ChevronRight, CheckCircle2 } from 'lucide-react';
import { toast } from 'react-toastify';
import { db, auth } from '../firebase';
import { collection, addDoc } from 'firebase/firestore';

const GuardianSetup = () => {
  const navigate = useNavigate();
  const [guardians, setGuardians] = useState([
    { name: '', phone: '' }
  ]);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const unsub = auth.onAuthStateChanged(user => {
      if (user) {
        setCurrentUser(user);
      } else {
        navigate('/');
      }
    });
    return () => unsub();
  }, [navigate]);

  const handleUpdate = (index, field, value) => {
    const newGuardians = [...guardians];
    newGuardians[index][field] = value;
    setGuardians(newGuardians);
  };

  const handleAddGuardian = () => {
    if (guardians.length < 2) {
      setGuardians([...guardians, { name: '', phone: '' }]);
    }
  };

  const handleRemoveGuardian = (index) => {
    if (guardians.length > 1) {
      setGuardians(guardians.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!currentUser) return;

    try {
      // Validate
      const validGuardians = guardians.filter(g => g.name.trim() !== '' && g.phone.trim() !== '');
      if (validGuardians.length === 0) {
        toast.error('Please add at least one valid guardian.');
        return;
      }

      // Save to Firebase
      for (const guardian of validGuardians) {
        await addDoc(collection(db, 'guardians'), {
          userId: currentUser.uid,
          guardianName: guardian.name,
          phoneNumber: guardian.phone,
          timestamp: new Date().toISOString()
        });
      }

      toast.success('Your Guardian setup is complete!', { icon: <ShieldCheck /> });
      navigate('/dashboard');
    } catch (error) {
      console.error(error);
      toast.error('Failed to save guardians. Pls try again.');
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f9fafb' }}>
      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        style={{ width: '100%', maxWidth: '600px', padding: '40px', background: '#ffffff', boxShadow: '0 10px 25px rgba(0,0,0,0.05)', border: '1px solid #e5e7eb', borderRadius: '24px' }}
      >
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{ width: '80px', height: '80px', background: 'var(--success-color)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', boxShadow: '0 0 40px rgba(16, 185, 129, 0.2)' }}>
            <Activity size={40} color="#fff" />
          </div>
          <h1 style={{ fontSize: '2rem', color: '#111827', marginBottom: '8px' }}>Safety First</h1>
          <p style={{ color: '#4b5563' }}>Please add up to 2 trusted guardians to active your Women Safety features.</p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <AnimatePresence>
            {guardians.map((guardian, index) => (
              <motion.div 
                key={index}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                style={{ background: '#f3f4f6', padding: '24px', borderRadius: '16px', border: '1px solid #e5e7eb' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <h3 style={{ color: '#111827', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <CheckCircle2 size={18} color="var(--primary-color)" /> Guardian {index + 1}
                  </h3>
                  {guardians.length > 1 && (
                    <button type="button" onClick={() => handleRemoveGuardian(index)} style={{ background: 'transparent', border: 'none', color: 'var(--danger-color)', cursor: 'pointer', fontSize: '0.875rem' }}>
                      Remove
                    </button>
                  )}
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div style={{ position: 'relative' }}>
                    <UserPlus size={18} style={{ position: 'absolute', left: '16px', top: '16px', color: '#9ca3af' }} />
                    <input 
                      type="text" 
                      placeholder="Full Name" 
                      required 
                      value={guardian.name}
                      onChange={(e) => handleUpdate(index, 'name', e.target.value)}
                      style={{ width: '100%', padding: '16px 16px 16px 48px', background: '#ffffff', border: '1px solid #d1d5db', borderRadius: '12px', color: '#111827', outline: 'none' }} 
                    />
                  </div>
                  <div style={{ position: 'relative' }}>
                    <Phone size={18} style={{ position: 'absolute', left: '16px', top: '16px', color: '#9ca3af' }} />
                    <input 
                      type="tel" 
                      placeholder="Phone Number (Include Country Code)" 
                      required 
                      value={guardian.phone}
                      onChange={(e) => handleUpdate(index, 'phone', e.target.value)}
                      style={{ width: '100%', padding: '16px 16px 16px 48px', background: '#ffffff', border: '1px solid #d1d5db', borderRadius: '12px', color: '#111827', outline: 'none' }} 
                    />
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {guardians.length < 2 && (
            <button 
              type="button" 
              onClick={handleAddGuardian}
              style={{ padding: '16px', background: 'transparent', border: '1px dashed #d1d5db', borderRadius: '16px', color: '#4b5563', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', transition: 'all 0.2s' }}
              onMouseEnter={(e) => { e.currentTarget.style.color = '#111827'; e.currentTarget.style.borderColor = '#9ca3af'; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = '#4b5563'; e.currentTarget.style.borderColor = '#d1d5db'; }}
            >
              <UserPlus size={18} /> Add Second Guardian (Optional)
            </button>
          )}

          <button type="submit" style={{ width: '100%', padding: '18px', background: 'var(--success-color)', color: '#fff', border: 'none', borderRadius: '16px', fontSize: '1.1rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginTop: '16px', cursor: 'pointer' }}>
            Complete Setup <ChevronRight size={20} />
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default GuardianSetup;
