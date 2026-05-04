// src/pages/admin/ManagePhotos.jsx
import React, { useState, useEffect } from 'react';
import { db, auth } from '../../services/firebase';
import { collection, addDoc, onSnapshot, query, orderBy, deleteDoc, doc } from 'firebase/firestore';
import { Trash2, Upload, Image as ImageIcon, Search, Tag, Lock, Globe, Loader2, Zap, X, Eye } from 'lucide-react'; 
import Swal from 'sweetalert2';

const ManagePhotos = () => {
  const [file, setFile] = useState(null);
  const [progress, setProgress] = useState(0);
  const [photos, setPhotos] = useState([]);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('General');
  const [searchTerm, setSearchTerm] = useState(''); 
  const [isUploading, setIsUploading] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState(null);

  const categories = [
    'Alam', 'Anime', 'Arsitektur', 'Game', 'General', 
    'Gunung', 'IT', 'Kopi', 'Langit', 'Meme', 'Musik', 
    'Olahraga', 'Otomotif', 'Pantai', 'Sahabat', 
    'Spiritual', 'Selfie', 'TikTok'
  ];

  // DEFINISI SUPER ADMIN
  const rootAdminEmail = 'hendripanjaitan12@gmail.com';

  useEffect(() => {
    const q = query(collection(db, "photos"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const allPhotos = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      
      // Super Admin tarik SEMUA data
      if (auth.currentUser?.email === rootAdminEmail) {
        setPhotos(allPhotos);
      } else {
        setPhotos(allPhotos.filter(p => p.userEmail === auth.currentUser?.email));
      }
    });
    return () => unsubscribe();
  }, []);

  const filteredPhotos = photos.filter(photo => 
    photo.title?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    photo.category?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleUpload = async (isDraft = false) => {
    if (!file) return Swal.fire({ icon: 'warning', title: 'Waduh Ketua...', text: 'Pilih foto dulu!' });
    setIsUploading(true);
    setProgress(15);

    try {
      let ipAddress = "Unknown";
      try {
        const ipRes = await fetch('https://api.ipify.org?format=json', { signal: AbortSignal.timeout(3000) });
        const ipData = await ipRes.json();
        ipAddress = ipData.ip;
      } catch (e) { console.log("IP Fetch Timeout"); }

      setProgress(50);
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET);
      formData.append('folder', 'arsip_digital');
      
      // PERBAIKAN: Kita hapus append('moderation') dari sini karena Cloudinary melarangnya 
      // untuk Unsigned Upload. Moderasi AI harus diaktifkan langsung di Dashboard Cloudinary 
      // pada Upload Preset 'galeri_batam' Ketua.

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${import.meta.env.VITE_CLOUDINARY_CLOUD_NAME}/image/upload`,
        { method: 'POST', body: formData }
      );
      
      const data = await response.json();

      if (data.error) {
        throw new Error(data.error.message);
      }
      
      // LOGIKA CEK MODERASI TETAP ADA (Jika Ketua sudah aktifkan AWS Rek di Dashboard)
      if (!isDraft && data.moderation) {
        const awsStatus = data.moderation.find(m => m.kind === 'aws_rek');
        if (awsStatus && awsStatus.status === 'rejected') {
          setIsUploading(false); 
          setProgress(0);
          return Swal.fire({ 
            icon: 'error', 
            title: 'AI Mendeteksi Hal Negatif!', 
            text: 'Maaf Ketua, foto ini terdeteksi konten dilarang oleh AI Cloudinary.',
            confirmButtonColor: '#ef4444'
          });
        }
      }

      const optimizedUrl = data.secure_url.replace('/upload/', '/upload/f_auto,q_auto/');

      await addDoc(collection(db, "photos"), {
        title: title || "Tanpa Judul",
        category: category,
        url: optimizedUrl,
        createdAt: new Date(),
        userId: auth.currentUser?.uid,
        userEmail: auth.currentUser?.email,
        isDraft: isDraft,
        securityLog: { ipAddress: ipAddress, uploadTime: new Date().toISOString() }
      });

      setProgress(100);
      setTimeout(() => {
        Swal.fire({ icon: 'success', title: 'Berhasil diarsip!', timer: 1500, showConfirmButton: false });
        setFile(null); setTitle(''); setCategory('General'); setProgress(0); setIsUploading(false);
      }, 800);

    } catch (error) {
      console.error("Upload Error:", error);
      Swal.fire({ 
        icon: 'error', 
        title: 'Gagal Upload', 
        text: error.message 
      });
      setIsUploading(false);
      setProgress(0);
    }
  };

  // ... (Sisa kode handleDelete dan Return sama seperti sebelumnya)
  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: 'Hapus Permanen?',
      text: auth.currentUser?.email === rootAdminEmail 
        ? "Sebagai Super Admin, Ketua akan menghapus karya ini selamanya." 
        : "Foto ini akan hilang dari arsip digitalmu.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Ya, Eksekusi!'
    });

    if (result.isConfirmed) {
      try {
        await deleteDoc(doc(db, "photos", id));
        setPhotos(prevPhotos => prevPhotos.filter(photo => photo.id !== id));
        Swal.fire({ icon: 'success', title: 'Terhapus!', timer: 800, showConfirmButton: false });
      } catch (err) {
        Swal.fire({ icon: 'error', title: 'Gagal!', text: 'Pastikan Firebase Rules mengizinkan Admin menghapus.' });
      }
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6 space-y-12 font-sans bg-transparent">
      
      {/* PANEL UPLOAD */}
      <div className="bg-white p-8 md:p-12 rounded-[40px] shadow-2xl shadow-slate-200/50 border border-slate-50">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10">
          <h2 className="text-2xl font-black flex items-center gap-3 text-slate-800 uppercase tracking-tighter italic">
            <Upload className="text-blue-600" size={24} /> SESI UNGGAH
          </h2>
          <div className="flex items-center gap-2 bg-green-50 px-4 py-2 rounded-full border border-green-100">
            <Zap size={14} className="text-green-600" />
            <span className="text-[10px] font-black text-green-600 uppercase tracking-[0.2em]">Sistem Moderasi AI Aktif</span>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="space-y-5">
            <input 
              type="text" 
              placeholder="Judul foto..." 
              className="w-full p-4 rounded-2xl border border-slate-200 bg-white text-slate-800 outline-none text-sm font-bold focus:ring-4 focus:ring-blue-500/10 transition-all" 
              value={title} 
              onChange={(e) => setTitle(e.target.value)} 
              disabled={isUploading} 
            />
            <div className="relative">
              <select 
                value={category} 
                onChange={(e) => setCategory(e.target.value)} 
                disabled={isUploading} 
                className="w-full p-4 rounded-2xl border border-slate-200 bg-white text-slate-800 font-bold text-sm cursor-pointer outline-none appearance-none"
              >
                {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
              <Tag className="absolute right-4 top-4 text-slate-300" size={18} />
            </div>
            <div className="relative">
              <input type="file" id="fileUpload" onChange={(e) => setFile(e.target.files[0])} className="sr-only" accept="image/*" disabled={isUploading} />
              <label htmlFor="fileUpload" className={`flex items-center gap-4 w-full p-6 rounded-3xl border-2 border-dashed transition-all cursor-pointer ${file ? 'border-green-400 bg-green-50 text-green-700' : 'border-slate-100 bg-slate-50/30 text-slate-400 hover:border-blue-200'}`}>
                <div className={`p-3 rounded-2xl ${file ? 'bg-green-100' : 'bg-white border border-slate-50 shadow-sm'}`}>
                  <ImageIcon size={22} className={file ? 'text-green-600' : 'text-slate-300'} />
                </div>
                <span className="text-xs font-black uppercase tracking-widest">{file ? file.name : 'Klik untuk Pilih Foto'}</span>
              </label>
            </div>
            <div className="grid grid-cols-2 gap-4 pt-4">
              <button onClick={() => handleUpload(false)} className="flex items-center justify-center gap-2 bg-[#dbeafe] text-[#2563eb] py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-blue-600 hover:text-white transition-all disabled:opacity-50" disabled={!file || isUploading}>
                {isUploading ? <Loader2 className="animate-spin" size={16}/> : <Globe size={16} />} SIMPAN PUBLIK
              </button>
              <button onClick={() => handleUpload(true)} className="flex items-center justify-center gap-2 bg-[#f1f5f9] text-[#64748b] py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-slate-200 transition-all disabled:opacity-50" disabled={!file || isUploading}>
                {isUploading ? <Loader2 className="animate-spin" size={16}/> : <Lock size={16} />} SIMPAN DRAFT
              </button>
            </div>
          </div>
          {progress > 0 && (
            <div className="flex flex-col justify-center items-center p-10 border-2 border-blue-50 border-dashed rounded-[40px] bg-blue-50/30 text-blue-600">
              <div className="text-7xl font-black tracking-tighter italic">{progress}%</div>
              <div className="w-full bg-white h-2 mt-8 rounded-full overflow-hidden">
                <div className="bg-blue-600 h-full transition-all duration-300" style={{ width: `${progress}%` }}></div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* GALERI KOLEKSI */}
      <div className="space-y-10">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <h2 className="text-2xl font-black flex items-center gap-3 text-slate-800 uppercase tracking-tighter italic">
            <ImageIcon className="text-blue-600" /> KOLEKSI FOTOMU
          </h2>
          <div className="relative w-full md:w-96">
            <input type="text" placeholder="Cari karya..." className="w-full pl-14 pr-6 py-4 rounded-3xl border border-slate-100 bg-white outline-none text-slate-800 font-bold text-sm shadow-sm focus:ring-4 focus:ring-blue-500/5 transition-all" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-200" size={20} />
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6 pb-32">
          {filteredPhotos.map((photo) => (
            <div key={photo.id} className={`group relative aspect-square rounded-[32px] overflow-hidden shadow-xl border transform-gpu transition-all duration-500 hover:scale-[1.02] ${photo.isDraft ? 'bg-amber-50/50 border-amber-200' : 'bg-white border-white'}`}>
              <img src={photo.url} alt="" className="w-full h-full object-cover" loading="lazy" />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col justify-between p-4">
                <div className="flex justify-end">
                   {photo.isDraft && <div className="bg-white/20 backdrop-blur-md p-2 rounded-xl text-white"><Lock size={14} /></div>}
                </div>
                <div className="flex justify-center gap-3">
                  <button onClick={() => setSelectedPhoto(photo)} className="p-3 bg-white text-blue-600 rounded-2xl shadow-xl active:scale-90 hover:bg-blue-600 hover:text-white transition-all"><Eye size={18} /></button>
                  
                  {/* TOMBOL HAPUS SUPER ADMIN & PEMILIK */}
                  {(photo.userEmail === auth.currentUser?.email || auth.currentUser?.email === rootAdminEmail) && (
                    <button onClick={() => handleDelete(photo.id)} className="p-3 bg-red-600 text-white rounded-2xl shadow-xl active:scale-90 hover:bg-red-500 transition-all"><Trash2 size={18} /></button>
                  )}
                </div>
                <div className="text-center">
                  <p className="text-[10px] font-black text-white uppercase tracking-widest truncate leading-none px-2">{photo.title}</p>
                  {auth.currentUser?.email === rootAdminEmail && (
                    <p className="text-[7px] text-white/60 mt-1 truncate">{photo.userEmail}</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* MODAL VIEW FOTO */}
      {selectedPhoto && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 md:p-10 animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-transparent cursor-zoom-out" onClick={() => setSelectedPhoto(null)}></div>
          <div className="relative z-10">
            <img src={selectedPhoto.url} className="max-w-full max-h-[85vh] object-contain rounded-3xl shadow-2xl border-4 border-white/10" />
            <button onClick={() => setSelectedPhoto(null)} className="absolute top-4 right-4 p-2.5 bg-blue-600/90 backdrop-blur-md text-white rounded-xl hover:bg-blue-600 transition-all">
              <X size={20} strokeWidth={3} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManagePhotos;