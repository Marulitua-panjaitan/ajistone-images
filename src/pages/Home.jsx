// src/pages/Home.jsx
import React, { useState, useEffect } from 'react';
import { db, auth } from '../services/firebase';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { Download, X, Eye, Search, RefreshCcw } from 'lucide-react';

// --- KOMPONEN EFEK TYPING ---
const TypingEffect = ({ text, speed = 100 }) => {
  const [displayedText, setDisplayedText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (!isDeleting && index < text.length) {
        setDisplayedText((prev) => prev + text.charAt(index));
        setIndex((prev) => prev + 1);
      } else if (isDeleting && index > 0) {
        setDisplayedText((prev) => prev.slice(0, -1));
        setIndex((prev) => prev - 1);
      } else if (!isDeleting && index === text.length) {
        setTimeout(() => setIsDeleting(true), 2000);
      } else if (isDeleting && index === 0) {
        setIsDeleting(false);
      }
    }, isDeleting ? speed / 2 : speed);
    return () => clearTimeout(timeout);
  }, [index, isDeleting, text, speed]);

  return (
    <p className="text-slate-500 text-sm md:text-base font-medium italic min-h-[1.5em] animate-in fade-in slide-in-from-bottom-2 duration-1000 delay-500">
      "{displayedText}"
      <span className="inline-block w-[2px] h-[1em] bg-blue-600 ml-1 animate-pulse align-middle"></span>
    </p>
  );
};

// --- KOMPONEN EMPTY STATE ---
const EmptyState = ({ category, onReset }) => (
  <div className="flex flex-col items-center justify-center py-20 px-4 animate-in fade-in zoom-in duration-700">
    <div className="relative text-7xl md:text-8xl animate-bounce duration-[3000ms]">😿</div>
    <h3 className="text-xl md:text-2xl font-black text-slate-800 uppercase tracking-tighter mb-2 mt-4">Ouch, Ketua!</h3>
    <p className="text-slate-500 text-sm text-center max-w-xs">Maaf, kategori "{category}" masih kosong atau belum ada foto publik...</p>
    <button onClick={onReset} className="mt-8 px-8 py-3 bg-blue-600 text-white text-[10px] font-black uppercase rounded-2xl shadow-xl shadow-blue-100 transition-all active:scale-95">
      Lihat Semua Koleksi
    </button>
  </div>
);

const SkeletonCard = () => (
  <div className="relative break-inside-avoid mb-4 animate-pulse">
    <div className="bg-slate-200 rounded-xl w-full h-64"></div>
  </div>
);

const Home = () => {
  const [photos, setPhotos] = useState([]);
  const [selectedImg, setSelectedImg] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  const categories = ['All', 'Alam', 'Anime', 'Arsitektur', 'Game', 'General', 'Gunung', 'IT', 'Kopi', 'Langit', 'Meme', 'Musik', 'Olahraga', 'Otomotif', 'Pantai', 'Sahabat', 'Spiritual', 'Selfie', 'TikTok'];

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => setUser(currentUser));
    const q = query(collection(db, "photos"), orderBy("createdAt", "desc"));
    const unsubscribeFirestore = onSnapshot(q, (snapshot) => {
      setPhotos(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setIsLoading(false);
    }, (error) => { console.error(error); setIsLoading(false); });
    return () => { unsubscribeAuth(); unsubscribeFirestore(); };
  }, []);

  // LOGIC FILTER: Sembunyikan Draft dari Publik
  const filteredPhotos = photos.filter(photo => {
    const matchSearch = photo.title?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchCategory = activeCategory === 'All' || photo.category === activeCategory;
    
    // Hanya tampilkan yang isDraft-nya false atau tidak ada (undefined)
    const isPublic = photo.isDraft !== true; 
    
    return matchSearch && matchCategory && isPublic;
  });

  const downloadImage = async (e, imageUrl, fileName) => {
    e.stopPropagation();
    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `ajistone-${fileName}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) { console.error(error); }
  };

  return (
    <div className="bg-white min-h-screen flex flex-col overflow-x-hidden font-sans">
      
      {/* HEADER SECTION */}
      <section className="pt-24 pb-6 px-4 text-center animate-in fade-in slide-in-from-top-4 duration-1000 ease-out">
        <div className="max-w-3xl mx-auto flex flex-col items-center space-y-6">
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-slate-900 leading-tight">
            Arsip Foto <span className="text-blue-600 font-serif italic">Sederhana.</span>
          </h1>
          
          <TypingEffect text="Simpan foto yang mungkin anda kenang kelak, Sebab yang tersisa dari perjalanan hidup hanyalah kenangan :)" speed={90} />
          
          {/* SEARCH BOX */}
          <div className="w-full max-w-md relative mt-4 animate-in fade-in zoom-in duration-1000 delay-700">
            <input 
              type="text" 
              placeholder="Cari momen publik..." 
              className="w-full pl-12 pr-4 py-3 rounded-2xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none shadow-sm transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Search className="absolute left-4 top-3.5 text-slate-400" size={20} />
          </div>

          {/* CATEGORIES */}
          <div className="w-full max-w-4xl px-2 mt-4 animate-in fade-in slide-in-from-right-8 duration-1000 delay-1000">
            <div className="flex items-center gap-2 overflow-x-auto pb-4 no-scrollbar">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-5 py-2 rounded-full text-xs font-bold transition-all flex-shrink-0 ${
                    activeCategory === cat ? 'bg-blue-600 text-white shadow-lg' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* MAIN GALLERY */}
      <main className="flex-grow max-w-[1600px] mx-auto px-4 md:px-6 pb-20 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-[1200ms]">
        {isLoading ? (
          <div className="columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
            {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : filteredPhotos.length > 0 ? (
          <div className="columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
            {filteredPhotos.map((photo) => (
              <div 
                key={photo.id} 
                className="relative break-inside-avoid group mb-4 cursor-pointer hover:shadow-2xl transition-all duration-300 rounded-xl overflow-hidden"
              >
                <div className="relative overflow-hidden rounded-xl bg-slate-100">
                  <img src={photo.url} alt={photo.title} className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-110" loading="lazy" />
                  
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                    <div className="flex justify-between items-end">
                      <div className="text-white overflow-hidden pr-2">
                        <p className="text-[10px] font-bold uppercase tracking-widest truncate">{photo.title}</p>
                        <p className="text-[8px] opacity-70 italic uppercase">by {photo.userEmail?.split('@')[0]}</p>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={(e) => { e.stopPropagation(); setSelectedImg(photo); }} className="p-2 bg-white/20 backdrop-blur-md rounded-full text-white active:scale-90 border border-white/10"><Eye size={14} /></button>
                        <button onClick={(e) => downloadImage(e, photo.url, photo.title)} className="p-2 bg-white/20 backdrop-blur-md rounded-full text-white active:scale-90 border border-white/10"><Download size={14} /></button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState category={activeCategory} onReset={() => { setActiveCategory('All'); setSearchTerm(''); }} />
        )}
      </main>

      {/* MODAL VIEW */}
      {selectedImg && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-2 bg-black/95 backdrop-blur-sm" onClick={() => setSelectedImg(null)}>
          <button className="absolute top-6 right-6 text-white/50 hover:text-white transition-colors"><X size={28}/></button>
          <div className="relative max-w-5xl w-full flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
            <img src={selectedImg.url} className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl" alt={selectedImg.title} />
          </div>
        </div>
      )}

      <style>{`.no-scrollbar::-webkit-scrollbar { display: none; }`}</style>
    </div>
  );
};

export default Home;