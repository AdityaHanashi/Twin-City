import React from 'react';
import { Info } from 'lucide-react';

const GithubIcon = ({size=16, className}) => <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path></svg>;
const TwitterIcon = ({size=16, className}) => <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"></path></svg>;

const AdminFooter = () => {
  return (
    <footer className="w-full bg-black/80 backdrop-blur-sm border-t border-white/5 py-4 px-8 flex items-center justify-between text-gray-500 text-xs mt-auto z-10 relative">
      <div className="flex items-center gap-6">
        <span className="text-gray-400">© 2026 Twin City</span>
        <button className="hover:text-white transition-colors flex items-center gap-1"><Info size={14}/> About</button>
        <button className="hover:text-white transition-colors flex items-center gap-1">Contact Authority</button>
        <button className="hover:text-white transition-colors flex items-center gap-1">Project Info</button>
      </div>
      
      <div className="flex items-center gap-4">
        <span className="font-mono opacity-50">v2.1.4-beta</span>
        <a href="#" className="hover:text-white transition-colors"><GithubIcon size={16} /></a>
        <a href="#" className="hover:text-white transition-colors"><TwitterIcon size={16} /></a>
      </div>
    </footer>
  );
};

export default AdminFooter;
