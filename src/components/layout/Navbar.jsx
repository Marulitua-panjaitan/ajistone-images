// src/components/layout/Navbar.jsx
import React, { useState, useEffect } from 'react';
import { Menu, X, Home, MessageCircle, LogOut, Camera, User, LogIn, UploadCloud } from 'lucide-react';
import { auth } from '../../services/firebase';
import { loginWithGoogle, logout } from '../../services/auth';
import { onAuthStateChanged } from 'firebase/auth';
import { Link, useLocation } from 'react-router-dom';

const Navbar = () => {
  const [user, setUser] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const rootAdminEmail = 'hendripanjaitan12@gmail.com';

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => setUser(currentUser));
    return () => unsubscribe();
  }, []);

  // Logika pengecekan halaman
  const isHomePage = location.pathname === '/';

  return (
    <>
      <nav className="w-full bg-white/80 backdrop-blur-xl border-b border-slate-100 sticky top-0 z-50 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 h-16 md:h-20 flex items-center justify-between">
          
          <div className="flex items-center gap-3 sm:gap-6">
            <button 
              onClick={() => setIsOpen(true)}
              className="p-2.5 hover:bg-blue-50 text-slate-600 hover:text-blue-600 rounded-xl transition-all active:scale-90"
            >
              <Menu size={24} />
            </button>

            <Link to="/" className="flex items-center gap-3 group">
              <div className="p-2.5 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl shadow-lg shadow-blue-200 group-hover:rotate-12 group-hover:scale-110 transition-all duration-500">
                <Camera size={20} className="text-white" />
              </div>
              
              <div className="flex flex-col">
                <span className="text-base md:text-lg font-black text-slate-800 uppercase italic leading-none pr-8 tracking-normal">
                  Aji<span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-cyan-500">Stone</span>
                </span>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="h-[1px] w-4 bg-blue-400 rounded-full"></span>
                  <p className="text-[8px] font-bold text-slate-400 uppercase tracking-[0.3em] leading-none">images</p>
                </div>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            {user ? (
              <div className="flex items-center gap-2 sm:gap-3 pl-4 border-l border-slate-100">
                
                {/* TOMBOL QUICK SWITCH (UNGGAH / BERANDA) */}
                <Link
                  to={isHomePage ? "/admin" : "/"}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900 text-white hover:bg-blue-600 transition-all active:scale-95 shadow-md"
                >
                  {isHomePage ? (
                    <>
                      <UploadCloud size={16} className="text-blue-400" />
                      <span className="text-[10px] font-black uppercase tracking-widest hidden xs:inline">Unggah</span>
                    </>
                  ) : (
                    <>
                      <Home size={16} className="text-cyan-400" />
                      <span className="text-[10px] font-black uppercase tracking-widest hidden xs:inline">Beranda</span>
                    </>
                  )}
                </Link>

                <div className="hidden md:block text-right ml-2">
                  <p className="text-[10px] font-black text-slate-800 uppercase leading-none tracking-tight">{user.displayName?.split(' ')[0]}</p>
                  <p className={`text-[8px] font-bold uppercase tracking-widest mt-0.5 ${user.email === rootAdminEmail ? 'text-blue-500' : 'text-green-500'}`}>
                    {user.email === rootAdminEmail ? 'Admin' : 'User'}
                  </p>
                </div>
                
                <div className={`w-10 h-10 rounded-xl p-0.5 border-2 transition-all duration-500 ${user.email === rootAdminEmail ? 'border-blue-500/20' : 'border-green-500/20'}`}>
                  <div className="w-full h-full rounded-lg overflow-hidden shadow-sm">
                    {user.photoURL ? (
                      <img src={user.photoURL} alt="profile" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-slate-100 flex items-center justify-center text-slate-400">
                        <User size={20} />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <button 
                onClick={loginWithGoogle}
                className="flex items-center gap-2 bg-slate-900 text-white px-5 py-2.5 rounded-xl text-xs font-black hover:bg-blue-600 transition-all shadow-lg active:scale-95"
              >
                <LogIn size={16} /> <span className="hidden sm:inline tracking-widest uppercase">Masuk</span>
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* Menu Drawer & Aside Tetap Sama Agar Tidak Otak-atik Menu Lainnya */}
      <div 
        className={`fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] transition-opacity duration-500 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setIsOpen(false)}
      />

      <aside className={`fixed top-0 left-0 h-full w-[280px] bg-white z-[110] shadow-2xl transition-transform duration-500 ease-out flex flex-col ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6 flex items-center justify-between border-b border-slate-50">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
            <span className="font-black text-slate-800 uppercase tracking-tighter">Menu Utama</span>
          </div>
          <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-slate-50 rounded-lg text-slate-400">
            <X size={20} />
          </button>
        </div>

        <div className="flex-grow p-4 space-y-1.5">
          <Link 
            to="/" 
            onClick={() => setIsOpen(false)}
            className={`flex items-center gap-4 px-4 py-3.5 rounded-2xl font-bold transition-all ${location.pathname === '/' ? 'bg-blue-50 text-blue-600' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            <Home size={20} /> <span className="text-sm uppercase tracking-tight">Beranda</span>
          </Link>

          {user && (
            <Link 
              to="/admin" 
              onClick={() => setIsOpen(false)}
              className={`flex items-center gap-4 px-4 py-3.5 rounded-2xl font-bold transition-all ${location.pathname === '/admin' ? 'bg-blue-50 text-blue-600' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              <UploadCloud size={20} /> <span className="text-sm uppercase tracking-tight">{user.email === rootAdminEmail ? 'Unggah Foto' : 'Unggah Foto'}</span>
            </Link>
          )}

          <a 
            href="https://wa.me/62895603618616" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center gap-4 px-4 py-3.5 rounded-2xl font-bold text-slate-500 hover:bg-slate-50 transition-all"
          >
            <MessageCircle size={20} /> <span className="text-sm uppercase tracking-tight">Hubungi Admin (WA)</span>
          </a>
        </div>

        <div className="p-6 border-t border-slate-100 bg-slate-50">
          {user ? (
            <button 
              onClick={() => { logout(); setIsOpen(false); }}
              className="w-full flex items-center justify-center gap-2 bg-red-50 text-red-600 py-3.5 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-red-100 transition-all"
            >
              <LogOut size={16} /> Keluar Akun
            </button>
          ) : (
            <button 
              onClick={() => { loginWithGoogle(); setIsOpen(false); }}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-blue-100 active:scale-95 transition-all"
            >
              <LogIn size={18} /> Masuk Sekarang
            </button>
          )}
        </div>
      </aside>
    </>
  );
};

export default Navbar;