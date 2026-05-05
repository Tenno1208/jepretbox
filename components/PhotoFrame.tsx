"use client";

import React, { useMemo } from 'react';
import { Trash2, Download, Sparkles, Star, Heart, Flower2, Rainbow } from 'lucide-react';

interface PhotoFrameProps {
  photo: {
    id?: number;
    blob: Blob;
    createdAt?: Date;
  };
  onDelete: (id: number) => void;
}

// 6 variasi frame yang berbeda-beda dan lucu
const FRAME_VARIANTS = [
  // 0 — Sakura Pink: border double + petal corners
  {
    wrapper: "bg-[#fff0f5] p-[10px] shadow-[0_8px_32px_#ffb6c155] border-[3px] border-[#ffb6c1] rounded-2xl",
    inner: "rounded-xl",
    footer: "bg-[#fff0f5]",
    label: "✿ sweet memory ✿",
    labelClass: "text-[#e75480] font-black tracking-widest text-[9px] uppercase",
    brand: <><span className="text-neutral-700">Jepret</span><span className="text-[#e75480]">Box</span></>,
    accent: <div className="flex justify-center gap-1 my-1">
      {[...Array(5)].map((_, i) => <span key={i} className="text-[#ffb6c1] text-[10px]">✿</span>)}
    </div>,
    ribbon: "bg-[#ffb6c1]",
    corner: "✿",
    cornerClass: "text-[#e75480] text-[12px]",
  },
  // 1 — Holographic: gradient shimmer
  {
    wrapper: "bg-gradient-to-br from-[#fce4ec] via-[#f3e5f5] to-[#e8eaf6] p-[10px] shadow-[0_8px_40px_#ce93d844] border border-[#f8bbd0] rounded-3xl",
    inner: "rounded-2xl",
    footer: "bg-transparent",
    label: "✦ holo moment ✦",
    labelClass: "text-[11px] font-bold tracking-[0.25em] uppercase bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-400 bg-clip-text text-transparent",
    brand: <span className="bg-gradient-to-r from-pink-500 via-fuchsia-500 to-purple-500 bg-clip-text text-transparent font-black">JepretBox</span>,
    accent: <div className="flex justify-center gap-2 my-1">
      {["★","✦","★","✦","★"].map((s,i)=><span key={i} className="text-[10px] text-purple-300">{s}</span>)}
    </div>,
    ribbon: "bg-gradient-to-r from-pink-400 to-purple-400",
    corner: "✦",
    cornerClass: "text-purple-400 text-[12px]",
  },
  // 2 — Y2K Sticker: chunky white border
  {
    wrapper: "bg-white p-[12px] shadow-[0_0_0_4px_#ff85a1,0_8px_30px_#ff85a133] rounded-2xl border-0",
    inner: "rounded-xl",
    footer: "bg-white",
    label: "🌸 omg slay 🌸",
    labelClass: "text-[#ff4d80] font-black text-[9px] tracking-[0.3em] uppercase",
    brand: <><span className="text-[#ff4d80]">Jepret</span><span className="text-neutral-800">Box</span></>,
    accent: <div className="flex justify-center gap-1 my-1">
      {["💅","⭐","💅","⭐","💅"].map((s,i)=><span key={i} className="text-[10px]">{s}</span>)}
    </div>,
    ribbon: "bg-[#ff85a1]",
    corner: "★",
    cornerClass: "text-[#ff85a1] text-[13px]",
  },
  // 3 — Matcha Aesthetic: sage green, minimal
  {
    wrapper: "bg-[#f5f9f0] p-[10px] border-[2px] border-[#c5d9b4] rounded-[2rem] shadow-[0_6px_24px_#c5d9b422]",
    inner: "rounded-[1.5rem]",
    footer: "bg-[#f5f9f0]",
    label: "🌿 vibe check ✓",
    labelClass: "text-[#6a9a56] font-bold text-[9px] tracking-[0.25em] uppercase",
    brand: <><span className="text-[#6a9a56]">Jepret</span><span className="text-neutral-600">Box</span></>,
    accent: <div className="flex justify-center gap-2 my-1">
      {["🌿","✦","🌿","✦","🌿"].map((s,i)=><span key={i} className="text-[10px]">{s}</span>)}
    </div>,
    ribbon: "bg-[#c5d9b4]",
    corner: "✿",
    cornerClass: "text-[#6a9a56] text-[12px]",
  },
  // 4 — Ribbon Bow: decorative top ribbon feel
  {
    wrapper: "bg-gradient-to-b from-[#fff5f8] to-white p-[10px] border-t-[5px] border-[#ff85a1] border-x-[1px] border-b-[1px] border-x-[#ffd6e0] border-b-[#ffd6e0] shadow-xl rounded-b-2xl rounded-t-lg",
    inner: "rounded-lg",
    footer: "bg-transparent",
    label: "🎀 cutest pic ever 🎀",
    labelClass: "text-[#ff4d80] font-black text-[9px] tracking-[0.2em] uppercase",
    brand: <><span className="text-neutral-700 italic">Jepret</span><span className="text-[#ff4d80] italic">Box</span></>,
    accent: <div className="text-center my-[2px]"><span className="text-[14px]">🎀</span></div>,
    ribbon: "bg-[#ff85a1]",
    corner: "❤",
    cornerClass: "text-[#ff85a1] text-[11px]",
  },
  // 5 — Starry Night: dark luxe
  {
    wrapper: "bg-[#1a1128] p-[10px] border border-[#6d3b8a] rounded-2xl shadow-[0_8px_40px_#6d3b8a55]",
    inner: "rounded-xl",
    footer: "bg-[#1a1128]",
    label: "✨ main character ✨",
    labelClass: "text-[#e0b4ff] font-bold text-[9px] tracking-[0.3em] uppercase",
    brand: <><span className="text-[#e0b4ff]">Jepret</span><span className="text-[#ff85c2]">Box</span></>,
    accent: <div className="flex justify-center gap-1 my-1">
      {["⭐","✨","⭐","✨","⭐"].map((s,i)=><span key={i} className="text-[10px]">{s}</span>)}
    </div>,
    ribbon: "bg-[#6d3b8a]",
    corner: "★",
    cornerClass: "text-[#e0b4ff] text-[12px]",
  },
];

export const PhotoFrame = ({ photo, onDelete }: PhotoFrameProps) => {
  const imageUrl = useMemo(() => URL.createObjectURL(photo.blob), [photo.blob]);

  // Pilih variant berdasarkan id foto biar konsisten
  const variant = FRAME_VARIANTS[(photo.id ?? 0) % FRAME_VARIANTS.length];

  return (
    <div className={`group relative transition-all duration-500 hover:-translate-y-3 hover:rotate-1 ${variant.wrapper}`}>
      
      {/* Corner decorations */}
      <span className={`absolute top-[6px] left-[6px] ${variant.cornerClass}`}>{variant.corner}</span>
      <span className={`absolute top-[6px] right-[6px] ${variant.cornerClass}`}>{variant.corner}</span>

      {/* Foto */}
      <div className={`relative aspect-[3/4] overflow-hidden bg-neutral-100 ${variant.inner}`}>
        <img
          src={imageUrl}
          alt="JepretBox Memory"
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />

        {/* Overlay */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3 backdrop-blur-[2px]">
          <button
            onClick={() => onDelete(photo.id!)}
            className="w-10 h-10 bg-white/10 hover:bg-red-500 rounded-full flex items-center justify-center text-white transition-colors border border-white/30"
          >
            <Trash2 size={16} />
          </button>
          <a
            href={imageUrl}
            download={`JepretBox_${photo.id}.png`}
            className="w-10 h-10 bg-white hover:bg-pink-500 rounded-full flex items-center justify-center text-neutral-800 hover:text-white transition-all shadow-lg"
          >
            <Download size={16} />
          </a>
        </div>
      </div>

      {/* Footer */}
      <div className={`mt-3 text-center px-1 pb-1 ${variant.footer}`}>
        {variant.accent}
        <p className={variant.labelClass}>{variant.label}</p>
        <p className="text-[13px] font-black tracking-tighter italic mt-[2px]">
          {variant.brand}
        </p>
        <p className="text-[7px] font-bold tracking-[0.2em] text-neutral-400 mt-[2px]">2026</p>
      </div>

      {/* Glossy sheen */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.07] bg-gradient-to-tr from-transparent via-white to-transparent rounded-inherit"></div>
    </div>
  );
};