"use client";

import React from 'react';
import { Trash2, Download, Heart } from 'lucide-react';

interface PhotoFrameProps {
  photo: {
    id?: number;
    blob: Blob;
  };
  onDelete: (id: number) => void;
}

export const PhotoFrame = ({ photo, onDelete }: PhotoFrameProps) => {
  const imageUrl = URL.createObjectURL(photo.blob);

  return (
    <div className="group relative bg-white p-3 pb-8 shadow-xl hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 border border-neutral-100">
      {/* Area Foto */}
      <div className="relative aspect-[3/4] overflow-hidden bg-neutral-100">
        <img 
          src={imageUrl} 
          alt="JepretBox Memory" 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        
        {/* Overlay Actions */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3 backdrop-blur-[2px]">
          <button 
            onClick={() => onDelete(photo.id!)}
            className="w-10 h-10 bg-white/10 hover:bg-red-500 rounded-full flex items-center justify-center text-white transition-colors border border-white/20"
          >
            <Trash2 size={18} />
          </button>
          <a 
            href={imageUrl} 
            download={`JepretBox_${photo.id}.png`}
            className="w-10 h-10 bg-white hover:bg-pink-500 rounded-full flex items-center justify-center text-neutral-800 hover:text-white transition-all shadow-lg"
          >
            <Download size={18} />
          </a>
        </div>
      </div>

      {/* Dekorasi Bagian Bawah Frame (Style Photobooth) */}
      <div className="mt-4 text-center px-2">
        <div className="flex justify-center items-center gap-2 mb-1">
          <div className="h-[1px] w-4 bg-pink-200"></div>
          <Heart size={10} className="text-pink-400 fill-pink-400" />
          <div className="h-[1px] w-4 bg-pink-200"></div>
        </div>
        <h3 className="text-[14px] font-black tracking-tighter text-neutral-800 uppercase italic">
          Jepret<span className="text-pink-500">Box</span>
        </h3>
        <p className="text-[8px] text-neutral-400 font-bold tracking-[0.2em] mt-1">
          PREMIUM MEMORY • 2026
        </p>
      </div>
      
      {/* Tekstur Kertas Glossy */}
      <div className="absolute inset-0 pointer-events-none opacity-10 bg-gradient-to-tr from-transparent via-white to-transparent"></div>
    </div>
  );
};