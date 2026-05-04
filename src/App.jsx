// src/App.jsx
import './assets/styles/index.css';
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer'; 
import Home from './pages/Home';
import ManagePhotos from './pages/admin/ManagePhotos';
import { Camera, WifiOff, RefreshCcw, HeartCrack, Ghost } from 'lucide-react'; // Tambah HeartCrack & Ghost

function App() {
  const [isAppLoading, setIsAppLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsAppLoading(false);
    }, 2000);

    const handleOnlineStatus = () => setIsOnline(navigator.onLine);

    window.addEventListener('online', handleOnlineStatus);
    window.addEventListener('offline', handleOnlineStatus);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('online', handleOnlineStatus);
      window.removeEventListener('offline', handleOnlineStatus);
    };
  }, []);

  if (isAppLoading) {
    return (
      <div className="fixed inset-0 bg-white z-[999] flex flex-col items-center justify-center">
        <div className="relative flex flex-col items-center gap-4">
          <div className="relative">
            <div className="absolute inset-0 bg-blue-400 rounded-full blur-xl opacity-20 animate-ping"></div>
            <Camera className="w-12 h-12 text-blue-600 relative animate-pulse" />
          </div>
          <div className="text-center">
            <h1 className="text-xl font-black text-slate-800 tracking-[0.2em] uppercase">
              AjiStone <span className="text-blue-600">Images</span>
            </h1>
          </div>
        </div>
      </div>
    );
  }

  // --- TAMPILAN OFFLINE DENGAN IKON LOKAL (ANTI KOSONG) ---
  if (!isOnline) {
    return (
      <div className="fixed inset-0 bg-white z-[1000] flex items-center justify-center p-6 animate-in fade-in duration-500">
        <div className="max-w-md w-full text-center space-y-6">
          
          {/* Ilustrasi Pengganti Kucing (Memakai Ikon Lokal) */}
          <div className="relative inline-block group">
            <div className="absolute inset-0 bg-red-100 rounded-[40px] blur-3xl opacity-50"></div>
            <div className="relative bg-white p-12 rounded-[40px] shadow-2xl border border-slate-100 flex flex-col items-center">
              
              <div className="relative">
                {/* Ikon Ghost/Hantu untuk efek "Lost" */}
                <Ghost size={80} className="text-slate-200 animate-bounce" />
                {/* Ikon HeartCrack untuk efek "Sedih" */}
                <HeartCrack size={40} className="text-red-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
              </div>
              
              <div className="absolute -bottom-2 -right-2 bg-red-600 text-white p-3 rounded-2xl shadow-xl border-4 border-white animate-bounce">
                <WifiOff size={24} />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase italic leading-none">
              Internet <span className="text-red-600">Terputus!</span>
            </h2>
            <p className="text-xs font-bold text-slate-500 leading-relaxed max-w-[280px] mx-auto uppercase tracking-wide">
              Aduh Ketua, jaringannya lagi ngambek. Hubungkan kembali internetmu untuk melihat galeri.
            </p>
          </div>

          <button 
            onClick={() => window.location.reload()}
            className="group flex items-center justify-center gap-3 bg-slate-900 text-white w-full py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] shadow-2xl hover:bg-blue-600 active:scale-95 transition-all"
          >
            <RefreshCcw size={16} className="group-hover:rotate-180 transition-transform duration-700" />
            Coba Hubungkan Lagi
          </button>

          <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest">
            AjiStone Offline System v1.1
          </p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <div className="flex flex-col min-h-screen bg-slate-50 animate-in fade-in duration-700">
        <Navbar />
        <main className="flex-grow container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/admin" element={<ManagePhotos />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

export default App;