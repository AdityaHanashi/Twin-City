import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, Phone, User, ExternalLink, ShieldAlert } from 'lucide-react';
import { toast } from 'react-toastify';
import { auth, googleProvider, db } from '../firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signInWithPopup } from 'firebase/auth';
import { collection, query, where, getDocs } from 'firebase/firestore';

const LandingPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [authMethod, setAuthMethod] = useState('email'); // email, phone
  const [isAdminLogin, setIsAdminLogin] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  
  // Phone Auth State
  const [phoneNo, setPhoneNo] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  
  const navigate = useNavigate();

  const checkGuardians = async (userId) => {
    try {
      const q = query(collection(db, 'guardians'), where('userId', '==', userId));
      const querySnapshot = await getDocs(q);
      return !querySnapshot.empty;
    } catch (error) {
      console.error("Error checking guardians:", error);
      return true; // Default to true on error so we don't break the flow
    }
  };

  const handleSendOTP = async () => {
    if (!phoneNo || phoneNo.length < 10) {
      toast.error('Please enter a valid phone number');
      return;
    }
    
    toast.info('Requesting OTP from server...');
    try {
      const formattedPhone = phoneNo.startsWith('+') ? phoneNo : '+91' + phoneNo.replace(/[^0-9]/g, '').slice(-10);
      const response = await fetch('http://localhost:5000/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: formattedPhone })
      });
      const data = await response.json();
      
      if (data.success) {
         toast.success('OTP Sent Successfully');
         setOtpSent(true);
      } else {
         toast.error(data.error || 'Failed to send OTP');
      }
    } catch (e) {
      toast.error('Network Error: Could not connect to OTP backend');
    }
  };

  const handleVerifyOTP = async () => {
    try {
      const formattedPhone = phoneNo.startsWith('+') ? phoneNo : '+91' + phoneNo.replace(/[^0-9]/g, '').slice(-10);
      const response = await fetch('http://localhost:5000/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: formattedPhone, otp: otpInput })
      });
      const data = await response.json();

      if (data.success) {
        toast.success('OTP Verified');
        try {
          // Sustaining Auth state
          const mockEmail = `${formattedPhone.replace(/[^0-9]/g, '')}@phone.twincity.com`;
          let result;
          try {
            result = await signInWithEmailAndPassword(auth, mockEmail, 'phoneauth123');
          } catch {
            result = await createUserWithEmailAndPassword(auth, mockEmail, 'phoneauth123');
          }
          
          const hasGuardians = await checkGuardians(result.user.uid);
          if (!hasGuardians) {
            navigate('/guardians-setup');
          } else {
            navigate('/dashboard');
          }
        } catch (error) {
           toast.error('Error logging in via phone credentials');
        }
      } else {
        toast.error(data.error || 'Invalid OTP. Please try again.');
      }
    } catch (e) {
       toast.error('Network error during verification');
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    
    if (isAdminLogin) {
      // Mock Admin bypass for demonstration purposes
      if (email.trim().toLowerCase() === 'admin@twincity.com' && password === 'admin123') {
        toast.success('Successfully logged in as Mock Admin!');
        navigate('/admin');
        return;
      }
      
      try {
        await signInWithEmailAndPassword(auth, email, password);
        toast.success('Successfully logged in as Admin!');
        navigate('/admin');
      } catch (error) {
        toast.error('Invalid Authentication. Tip: Use admin@twincity.com / admin123 for demo');
      }
      return;
    }

    if (authMethod !== 'email') {
      toast.info('Phone auth is currently disabled. Please use Email or Google Auth.');
      return;
    }

    try {
      let result;
      if (isLogin) {
        result = await signInWithEmailAndPassword(auth, email, password);
        toast.success('Successfully logged in!');
      } else {
        result = await createUserWithEmailAndPassword(auth, email, password);
        toast.success('Account created successfully!');
      }
      
      const hasGuardians = await checkGuardians(result.user.uid);
      if (!hasGuardians) {
        navigate('/guardians-setup');
      } else {
        navigate('/dashboard');
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      toast.success('Successfully logged in with Google!');
      
      const hasGuardians = await checkGuardians(result.user.uid);
      if (!hasGuardians) {
        navigate('/guardians-setup');
      } else {
        navigate('/dashboard');
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <div style={{ position: 'relative', minHeight: '100vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Video Background and Overlay */}
      <div style={{ position: 'absolute', inset: 0, zIndex: -2, overflow: 'hidden' }}>
        <video
          autoPlay
          loop
          muted
          playsInline
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            width: '100vw',
            height: '100vh',
            objectFit: 'cover',
            transform: 'translate(-50%, -50%)',
            filter: 'brightness(0.8) contrast(1.1)',
          }}
          src="/videos/video1.mp4"
        />
        <div style={{ 
          position: 'absolute', 
          inset: 0, 
          background: 'linear-gradient(135deg, rgba(79, 70, 229, 0.4) 0%, rgba(129, 140, 248, 0.2) 50%, rgba(243, 244, 246, 0.4) 100%)', 
          zIndex: 1 
        }} />
      </div>

      {/* Landing Navbar */}
      <nav className="glass-panel" style={{ 
        margin: '24px', 
        padding: '12px 40px', 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        zIndex: 10, 
        background: 'rgba(255, 255, 255, 0.7)', 
        backdropFilter: 'blur(20px)', 
        border: '1px solid rgba(255, 255, 255, 0.5)',
        boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.15)',
        borderRadius: '20px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <motion.div
            initial={{ scale: 0.8, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 200, damping: 10 }}
            style={{ 
              width: '44px', 
              height: '44px', 
              borderRadius: '12px', 
              background: '#fff', 
              padding: '4px', 
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center' 
            }}
          >
             <img src="/logo/logo1.jpeg" alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: '8px' }} />
          </motion.div>
          <span style={{ color: 'var(--primary-color)', fontWeight: '800', fontSize: '1.6rem', letterSpacing: '-0.5px' }}>Twin City</span>
        </div>
        <div style={{ display: 'flex', gap: '40px' }}>
          <a href="#" onClick={(e) => { e.preventDefault(); toast.info('About Us section coming soon!'); }} style={{ fontWeight: 600, color: 'var(--text-main)', fontSize: '0.95rem' }}>About Us</a>
          <a href="#" onClick={(e) => { e.preventDefault(); toast.info('Contact Us section coming soon!'); }} style={{ fontWeight: 600, color: 'var(--text-main)', fontSize: '0.95rem' }}>Contact Us</a>
        </div>
      </nav>

      {/* Main Content Split */}
      <div style={{ flex: 1, display: 'flex', padding: '0 16px', gap: '16px', marginBottom: '16px', alignItems: 'center', justifyContent: 'center' }}>
        
        {/* Auth Form Container */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="glass-panel" 
          style={{ 
            flex: 1, 
            maxWidth: '480px', 
            padding: '48px', 
            background: 'rgba(255, 255, 255, 0.85)', 
            backdropFilter: 'blur(24px)', 
            border: '1px solid rgba(255, 255, 255, 0.5)', 
            boxShadow: '0 32px 64px -12px rgba(0, 0, 0, 0.15)', 
            borderRadius: '32px' 
          }}
        >
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <h1 style={{ fontSize: '2.8rem', color: 'var(--text-main)', marginBottom: '12px', fontWeight: '800', letterSpacing: '-1px' }}>
              {isLogin ? (isAdminLogin ? 'Admin Portal' : 'Welcome Back') : 'Join Us'}
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>
              {isLogin ? (isAdminLogin ? 'Secure access for officials' : 'Sign in to access your dashboard') : 'Create an account to report issues'}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', background: '#f3f4f6', padding: '6px', borderRadius: '16px' }}>
            <button 
              onClick={() => { setIsLogin(true); setIsAdminLogin(false); }}
              className={isLogin && !isAdminLogin ? 'glass-button' : 'glass-button-outline'}
              style={{ flex: 1, padding: '12px', borderRadius: '16px', transition: 'all 0.3s' }}
            >
               User
            </button>
            <button 
              onClick={() => setIsLogin(false)}
              className={!isLogin ? 'glass-button' : 'glass-button-outline'}
              style={{ flex: 1, padding: '12px', borderRadius: '16px', transition: 'all 0.3s' }}
            >
               Sign Up
            </button>
            <button 
              onClick={() => { setIsLogin(true); setIsAdminLogin(true); }}
              className={isAdminLogin ? 'glass-button' : 'glass-button-outline'}
              style={{ flex: 1, padding: '12px', borderRadius: '16px', transition: 'all 0.3s' }}
            >
               Admin
            </button>
          </div>

          {!isAdminLogin && isLogin && (
            <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
              <button 
                onClick={() => setAuthMethod('email')}
                style={{ flex: 1, padding: '8px', borderRadius: '8px', border: authMethod === 'email' ? 'none' : '1px solid #e5e7eb', background: authMethod === 'email' ? '#111827' : 'transparent', color: authMethod === 'email' ? '#fff' : '#111827', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
              >
                <Mail size={16} /> Email
              </button>
              <button 
                onClick={() => setAuthMethod('phone')}
                style={{ flex: 1, padding: '8px', borderRadius: '8px', border: authMethod === 'phone' ? 'none' : '1px solid #e5e7eb', background: authMethod === 'phone' ? '#111827' : 'transparent', color: authMethod === 'phone' ? '#fff' : '#111827', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
              >
                <Phone size={16} /> Phone
              </button>
            </div>
          )}

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {!isLogin && (
              <div>
                <div style={{ position: 'relative' }}>
                  <User size={20} style={{ position: 'absolute', left: '16px', top: '16px', color: '#9ca3af' }} />
                  <input type="text" style={{ width: '100%', padding: '16px 16px 16px 48px', background: '#f9fafb', border: '1px solid #d1d5db', borderRadius: '16px', color: '#111827', fontSize: '1rem', outline: 'none' }} placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} required />
                </div>
              </div>
            )}

            {authMethod === 'email' || isAdminLogin || !isLogin ? (
              <>
                <div>
                  <div style={{ position: 'relative' }}>
                    <Mail size={20} style={{ position: 'absolute', left: '16px', top: '16px', color: 'var(--primary-color)', opacity: 0.7 }} />
                    <input type="email" className="glass-input" style={{ paddingLeft: '48px', height: '54px', borderRadius: '16px' }} placeholder={isAdminLogin ? "Admin Email" : "Email Address"} value={email} onChange={(e) => setEmail(e.target.value)} required />
                  </div>
                </div>
                <div>
                  <div style={{ position: 'relative' }}>
                    <Lock size={20} style={{ position: 'absolute', left: '16px', top: '16px', color: 'var(--primary-color)', opacity: 0.7 }} />
                    <input type="password" className="glass-input" style={{ paddingLeft: '48px', height: '54px', borderRadius: '16px' }} placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                  </div>
                </div>
                <button type="submit" className="glass-button" style={{ width: '100%', padding: '16px', marginTop: '8px', fontSize: '1.2rem', borderRadius: '16px' }}>
                  {isLogin ? (isAdminLogin ? 'Secure Admin Login' : 'Sign In Now') : 'Create Account'}
                </button>
              </>
            ) : (
              <>
                <div>
                  <div style={{ position: 'relative' }}>
                    <Phone size={20} style={{ position: 'absolute', left: '16px', top: '16px', color: '#9ca3af' }} />
                    <input type="tel" style={{ width: '100%', padding: '16px 16px 16px 48px', background: '#f9fafb', border: '1px solid #d1d5db', borderRadius: '16px', color: '#111827', fontSize: '1rem', outline: 'none' }} placeholder="+91 98765 43210" value={phoneNo} onChange={e => setPhoneNo(e.target.value)} required disabled={otpSent} />
                  </div>
                </div>
                {otpSent && (
                  <div>
                    <div style={{ position: 'relative' }}>
                      <Lock size={20} style={{ position: 'absolute', left: '16px', top: '16px', color: '#9ca3af' }} />
                      <input type="text" style={{ width: '100%', padding: '16px 16px 16px 48px', background: '#f9fafb', border: '1px solid #d1d5db', borderRadius: '16px', color: '#111827', fontSize: '1rem', outline: 'none' }} placeholder="Enter 6-digit OTP" value={otpInput} onChange={e => setOtpInput(e.target.value)} required />
                    </div>
                  </div>
                )}
                
                {!otpSent ? (
                  <button type="button" onClick={handleSendOTP} style={{ width: '100%', padding: '16px', marginTop: '8px', background: '#111827', color: '#fff', border: 'none', borderRadius: '16px', fontSize: '1.1rem', fontWeight: 'bold', cursor: 'pointer' }}>
                    Send OTP via SMS
                  </button>
                ) : (
                  <button type="button" onClick={handleVerifyOTP} style={{ width: '100%', padding: '16px', marginTop: '8px', background: 'var(--success-color)', color: '#fff', border: 'none', borderRadius: '16px', fontSize: '1.1rem', fontWeight: 'bold', cursor: 'pointer' }}>
                    Verify OTP & Login
                  </button>
                )}
              </>
            )}

            {isLogin && !isAdminLogin && (
              <>
                <div style={{ display: 'flex', alignItems: 'center', margin: '16px 0', color: '#9ca3af' }}>
                  <div style={{ flex: 1, height: '1px', background: '#e5e7eb' }}></div>
                  <span style={{ padding: '0 8px', fontSize: '0.875rem' }}>or continue with</span>
                  <div style={{ flex: 1, height: '1px', background: '#e5e7eb' }}></div>
                </div>
                <button type="button" onClick={handleGoogleSignIn} style={{ width: '100%', padding: '16px', color: '#111827', background: '#ffffff', border: '1px solid #d1d5db', borderRadius: '16px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '12px', fontSize: '1.1rem', transition: 'all 0.3s', cursor: 'pointer', fontWeight: 600 }} onMouseEnter={(e) => e.currentTarget.style.background = '#f9fafb'} onMouseLeave={(e) => e.currentTarget.style.background = '#ffffff'}>
                  <svg viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.16v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.16C1.43 8.55 1 10.22 1 12s.43 3.45 1.16 4.93l3.68-2.84z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.16 7.07l3.68,2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                  </svg>
                  Continue with Google
                </button>
              </>
            )}
          </form>
        </motion.div>
      </div>

      <footer style={{ 
        margin: '0 24px 24px', 
        padding: '24px', 
        textAlign: 'center', 
        background: 'rgba(255, 255, 255, 0.7)', 
        backdropFilter: 'blur(16px)', 
        borderRadius: '24px', 
        border: '1px solid rgba(255, 255, 255, 0.4)',
        boxShadow: '0 4px 24px rgba(0,0,0,0.05)'
      }}>
         <div style={{ display: 'flex', justifyContent: 'center', gap: '32px', marginBottom: '12px' }}>
          <a href="#" style={{ color: 'var(--text-muted)', fontWeight: 500 }}>Twitter</a>
          <a href="#" style={{ color: 'var(--text-muted)', fontWeight: 500 }}>Facebook</a>
          <a href="#" style={{ color: 'var(--text-muted)', fontWeight: 500 }}>LinkedIn</a>
        </div>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>&copy; {new Date().getFullYear()} Twin City Infrastructure Management. Built for the future.</p>
      </footer>
    </div>
  );
};

export default LandingPage;

