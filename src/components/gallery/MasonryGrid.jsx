import React from 'react';

const MasonryGrid = () => {
  // Dummy data untuk testing
  const dummyImages = [
    "https://images.unsplash.com/photo-1506744038136-46273834b3fb",
    "https://images.unsplash.com/photo-1470770841072-f978cf4d019e",
    "https://images.unsplash.com/photo-1441974231531-c6227db76b6e",
    "https://images.unsplash.com/photo-1501785888041-af3ef285b470"
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {dummyImages.map((src, index) => (
        <div key={index} className="overflow-hidden rounded-2xl shadow-md hover:shadow-xl transition-shadow duration-300">
          <img src={src} alt="Gallery" className="w-full h-64 object-cover hover:scale-105 transition-transform duration-500" />
        </div>
      ))}
    </div>
  );
};

export default MasonryGrid;