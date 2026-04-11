const Footer = () => {
  return (
    <footer className="glass-panel" style={{ margin: '0 16px 16px', padding: '24px', textAlign: 'center' }}>
      <div style={{ display: 'flex', justifyContent: 'center', gap: '24px', marginBottom: '16px' }}>
        <a href="#about" style={{ color: 'var(--text-muted)' }}>About Us: We aim to provide real-time smart transit solutions.</a>
        <a href="#contact" style={{ color: 'var(--text-muted)' }}>Contact Us</a>
        <a href="mailto:admin@twincity.com" style={{ color: 'var(--text-muted)' }}>Admin: admin@twincity.com</a>
      </div>
      <p style={{ fontSize: '0.875rem' }}>&copy; {new Date().getFullYear()} Twin City Setup. All rights reserved.</p>
    </footer>
  );
};

export default Footer;
