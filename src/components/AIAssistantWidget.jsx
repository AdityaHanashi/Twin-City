import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, X, ChevronRight } from 'lucide-react';

export default function AIAssistantWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [stage, setStage] = useState('main'); // main, report
  const navigate = useNavigate();

  const handleSelect = (option) => {
    if (option === 'report') {
      setStage('report');
    } else if (option === 'tracking') {
      navigate('/transport/track');
      setIsOpen(false);
      setStage('main');
    } else if (option === 'women-safety') {
      navigate('/women-safety');
      setIsOpen(false);
      setStage('main');
    } else if (option === 'transport') {
      navigate('/transport');
      setIsOpen(false);
      setStage('main');
    } else if (option === 'utilities') {
      navigate('/utilities');
      setIsOpen(false);
      setStage('main');
    }
  };

  const menuVariants = {
    hidden: { opacity: 0, y: 20, scale: 0.95 },
    visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.2 } },
    exit: { opacity: 0, y: 20, scale: 0.95, transition: { duration: 0.1 } }
  };

  return (
    <div style={{ position: 'fixed', bottom: '32px', right: '32px', zIndex: 9999 }}>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            variants={menuVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="glass-panel"
            style={{ position: 'absolute', bottom: '80px', right: '0', width: '320px', padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px', boxShadow: '0 10px 40px rgba(0,0,0,0.3)', border: '1px solid var(--primary-color)' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '12px' }}>
              <div style={{ background: 'var(--primary-color)', width: '40px', height: '40px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ fontSize: '1.2rem' }}>🤖</span>
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#fff' }}>AI Assistant</h3>
                <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>Online</p>
              </div>
            </div>

            <div style={{ background: 'rgba(79, 70, 229, 0.1)', padding: '12px', borderRadius: '12px', border: '1px solid rgba(79, 70, 229, 0.2)' }}>
              <p style={{ margin: 0, color: 'var(--text-main)', fontSize: '0.95rem' }}>
                {stage === 'main' ? 'How may I help you?' : 'What kind of issue would you like to report?'}
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {stage === 'main' ? (
                <>
                  <button onClick={() => handleSelect('report')} className="glass-button-outline" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px' }}>
                    Report Issue <ChevronRight size={16} />
                  </button>
                  <button onClick={() => handleSelect('tracking')} className="glass-button-outline" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px' }}>
                    Tracking Issues <ChevronRight size={16} />
                  </button>
                  <button onClick={() => handleSelect('women-safety')} className="glass-button-outline" style={{ borderColor: 'var(--danger-color)', color: 'var(--danger-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px' }}>
                    Women Safety <ChevronRight size={16} />
                  </button>
                </>
              ) : (
                <>
                  <button onClick={() => handleSelect('transport')} className="glass-button-outline" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px' }}>
                    Transport <ChevronRight size={16} />
                  </button>
                  <button onClick={() => handleSelect('utilities')} className="glass-button-outline" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px' }}>
                    Public Utilities <ChevronRight size={16} />
                  </button>
                  <button onClick={() => handleSelect('women-safety')} className="glass-button-outline" style={{ borderColor: 'var(--danger-color)', color: 'var(--danger-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px' }}>
                    Women Safety <ChevronRight size={16} />
                  </button>
                  <button onClick={() => setStage('main')} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', marginTop: '8px', fontSize: '0.8rem' }}>
                    &larr; Back
                  </button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => { setIsOpen(!isOpen); setStage('main'); }}
        style={{
          width: '64px',
          height: '64px',
          borderRadius: '50%',
          background: isOpen ? 'var(--danger-color)' : 'var(--primary-color)',
          border: 'none',
          color: '#fff',
          cursor: 'pointer',
          boxShadow: isOpen ? '0 0 30px rgba(239, 68, 68, 0.5)' : '0 0 30px rgba(79, 70, 229, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
        }}
        onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
        onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
      >
        {isOpen ? <X size={28} /> : <MessageSquare size={28} />}
      </button>
    </div>
  );
}
