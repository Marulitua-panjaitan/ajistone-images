// src/components/gallery/MarqueeScroll.jsx
import React, { useState, useEffect } from 'react';
import { db } from '../../services/firebase';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';

const MarqueeScroll = () => {
  const [photos, setPhotos] = useState([]);

  useEffect(() => {
    // Ambil semua foto dari Firestore untuk marquee
    const q = query(collection(db, "photos"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setPhotos(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, []);

  if (photos.length === 0) return null; // Jangan tampilkan apa-apa jika belum ada foto

  // Gandakan array foto untuk menciptakan efek infinite loop yang mulus
  const duplicatedPhotos = [...photos, ...photos, ...photos]; 

  return (
    <div className="w-full overflow-hidden bg-slate-100 py-6 border-y border-slate-200">
      <div className="flex animate-marquee hover:[animation-play-state:paused]">
        {duplicatedPhotos.map((photo, index) => (
          <div key={`${photo.id}-${index}`} className="flex-none w-64 h-64 mx-3 rounded-2xl overflow-hidden shadow-md border-4 border-white">
            <img 
              src={photo.url} 
              alt={photo.title || 'Marquee Image'} 
              className="w-full h-full object-cover"
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default MarqueeScroll;