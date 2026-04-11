import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import Footer from './Footer';
import AIAssistantWidget from './AIAssistantWidget';

const Layout = () => {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');

  return (
    <div className="app-container">
      {!isAdmin && <Sidebar />}
      <div className="main-content" style={{ marginLeft: isAdmin ? 0 : undefined }}>
        <Navbar />
        <div className="page-container">
          <Outlet />
        </div>
        <Footer />
        {!isAdmin && <AIAssistantWidget />}
      </div>
    </div>
  );
};

export default Layout;
