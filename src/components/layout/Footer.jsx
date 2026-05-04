import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, LayoutDashboard, Heart, Camera } from 'lucide-react';

const Footer = () => {
  const location = useLocation();
  const year = new Date().getFullYear();
  const isAdminPage = location.pathname === '/admin';

  return (
    <footer className="w-full bg-white border-t border-slate-100 pt-12 pb-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex flex-col items-center gap-8">
          
          {/* Navigasi Cepat di Footer */}
          <div className="flex items-center gap-8">
            <Link 
              to="/" 
              className={`flex flex-col items-center gap-1 transition-all ${!isAdminPage ? 'text-blue-600 font-bold' : 'text-slate-400 hover:text-slate-600'}`}
            >
              <Home size={20} />
              <span className="text-[10px] uppercase tracking-widest">Beranda</span>
            </Link>

            <div className="h-8 w-[1px] bg-slate-100" />

            <Link 
              to="/admin" 
              className={`flex flex-col items-center gap-1 transition-all ${isAdminPage ? 'text-blue-600 font-bold' : 'text-slate-400 hover:text-slate-600'}`}
            >
              <LayoutDashboard size={20} />
              <span className="text-[10px] uppercase tracking-widest">Upload</span>
            </Link>
          </div>

          {/* Logo & Copyright */}
          <div className="flex flex-col items-center gap-2">
            <div className="flex items-center gap-2 text-slate-300 mb-2">
              <Camera size={16} />
              <div className="h-[1px] w-12 bg-slate-100" />
              <Heart size={16} className="fill-slate-100" />
              <div className="h-[1px] w-12 bg-slate-100" />
              <span className="text-[10px] font-bold">2026</span>
            </div>
            
            <p className="text-[11px] text-slate-500 font-medium tracking-tight text-center leading-relaxed">
              &copy; All Rights Reserved. <br className="sm:hidden" />
              <span className="text-slate-800 font-bold uppercase">Maruli Tua</span> 
              <span className="mx-2 text-slate-300">×</span> 
              <span className="text-blue-600 font-bold uppercase">Gemini AI</span>
            </p>
            
            <p className="text-[9px] text-slate-400 uppercase tracking-[0.3em] mt-2">
              Batam Industrial Photography
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;