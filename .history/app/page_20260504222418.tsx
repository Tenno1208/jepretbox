"use client";

import React, { useRef, useState, useEffect } from 'react';
import { db } from '@/lib/db';
import { useLiveQuery } from 'dexie-react-hooks';
import { Camera, Trash2, Download, Heart, Sparkles, Crown } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function JepretBox() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);

  const photos = useLiveQuery(() => db.photos.orderBy('createdAt').reverse().toArray());

  useEffect(() => {
    async function setupCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { aspectRatio: 3/4, facingMode: "user" }, 
          audio: false 
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setIsStreaming(true);
        }
      } catch (err) {
        console.error("Akses kamera ditolak", err);
      }
    }
    setupCamera();
  }, []);

  const takePhoto = () => {
    setCountdown(3);
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev === 1) {
          clearInterval(timer);
          capture();
          return null;
        }
        return prev ? prev - 1 : null;
      });
    }, 1000);
  };

  const capture = () => {
    if (canvasRef.current && videoRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        // Efek Mirror
        context.translate(canvasRef.current.width, 0);
        context.scale(-1, 1);
        context.drawImage(videoRef.current, 0, 0);
        
        canvasRef.current.toBlob(async (blob) => {
          if (blob) {
            await db.photos.add({ blob, createdAt: new Date() });
            confetti({ 
              particleCount: 150, 
              spread: 70, 
              origin: { y: 0.6 }, 
              colors: ['#FF89B5', '#000000', '#FFD700'] 
            });
          }
        }, 'image/png');
      }
    }
  };

  return (
    <main className="min-h-screen bg-[#FFF5F7] p-4 md:p-8 relative overflow-x-hidden">
      
      {/* --- LOGO AREA (Sesuai Gambar) --- */}
      <div className="max-w-4xl mx-auto text-center mb-10 flex flex-col items-center">
        <div className="relative inline-block">
          {/* Mahkota Kuning */}
          <Crown className="text-[#FFD700] absolute -top-8 -left-6 rotate-[-20deg] fill-[#FFD700]" size={40} />
          <h1 className="text-6xl md:text-7xl font-black tracking-tight flex items-center">
            <span className="text-[#2D2D2D]">Jepret</span>
            <span className="text-[#FF89B5] drop-shadow-[2px_2px_0px_#2D2D2D]">Box</span>
          </h1>
        </div>
        
        {/* Slogan Banner */}
        <div className="mt-4 bg-[#FF89B5] text-white px-6 py-1 rounded-full text-sm md:text-lg font-bold shadow-[4px_4px_0px_#2D2D2D] flex items-center gap-2">
          FOTO LUCU, KENANGAN GEMES! <Heart size={16} fill="white" />
        </div>
      </div>

      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10">
        
        {/* --- AREA KAMERA (Dibuat seperti Box Pink) --- */}
        <div className="relative">
          {/* Speech Bubble kecil */}
          <div className="absolute -top-10 left-0 bg-white border-2 border-[#2D2D2D] px-4 py-2 rounded-2xl font-bold text-[#FF89B5] text-xs shadow-[3px_3px_0px_#2D2D2D] z-20 animate-bounce">
            Jepret, senyum, simpan!
          </div>

          <div className="relative rounded-[3rem] overflow-hidden border-[10px] border-[#2D2D2D] shadow-[15px_15px_0px_#FF89B5] bg-white aspect-[3/4]">
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              className="w-full h-full object-cover scale-x-[-1]" 
            />
            
            {/* Countdown Overlay */}
            {countdown !== null && (
              <div className="absolute inset-0 flex items-center justify-center bg-[#FF89B5]/40 backdrop-blur-md">
                <span className="text-[12rem] font-black text-white drop-shadow-[10px_10px_0px_#2D2D2D]">
                  {countdown}
                </span>
              </div>
            )}

            {/* Tombol Shutter Mewah */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2">
              <button 
                onClick={takePhoto}
                disabled={countdown !== null}
                className="bg-[#2D2D2D] p-6 rounded-full text-white hover:scale-110 transition-transform active:scale-95 disabled:opacity-50 group border-4 border-[#FF89B5]"
              >
                <Camera size={40} className="group-hover:rotate-12 transition-transform" />
              </button>
            </div>
          </div>
          
          {/* Ornamen Bintang & Hati di sekitar kamera */}
          <Sparkles className="absolute -bottom-6 -right-6 text-[#FFD700]" size={48} />
          <Heart className="absolute top-1/2 -right-10 text-[#FF89B5] fill-[#FF89B5] opacity-50" size={32} />
        </div>

        {/* --- AREA GALERI --- */}
        <div className="bg-white rounded-[3rem] p-8 border-4 border-[#2D2D2D] shadow-[10px_10px_0px_#2D2D2D] h-fit">
          <h2 className="text-3xl font-black text-[#2D2D2D] mb-6 flex items-center gap-2">
            HASIL FOTO <Heart className="text-[#FF89B5] fill-[#FF89B5]" size={24} />
          </h2>
          
          <div className="grid grid-cols-2 gap-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
            {photos?.map((photo) => (
              <div key={photo.id} className="relative group rounded-2xl overflow-hidden border-4 border-[#2D2D2D] hover:rotate-2 transition-transform shadow-md">
                <img 
                  src={URL.createObjectURL(photo.blob)} 
                  alt="Captured" 
                  className="w-full aspect-[3/4] object-cover"
                />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                  <button 
                    onClick={() => db.photos.delete(photo.id!)}
                    className="p-3 bg-[#FF4B4B] border-2 border-white rounded-full text-white hover:scale-110"
                  >
                    <Trash2 size={20} />
                  </button>
                  <a 
                    href={URL.createObjectURL(photo.blob)} 
                    download={`JepretBox-${photo.id}.png`}
                    className="p-3 bg-[#FF89B5] border-2 border-white rounded-full text-white hover:scale-110"
                  >
                    <Download size={20} />
                  </a>
                </div>
              </div>
            ))}
          </div>

          {photos?.length === 0 && (
            <div className="text-center py-20">
              <p className="text-[#2D2D2D]/40 font-bold italic text-xl">Ayo bergaya! ✨</p>
            </div>
          )}
        </div>
      </div>

      <canvas ref={canvasRef} className="hidden" />

      {/* --- STYLE TAMBAHAN --- */}
      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #FF89B5;
          border-radius: 10px;
        }
        body {
          background-image: 
            radial-gradient(#FF89B5 1.5px, transparent 1.5px),
            radial-gradient(#FF89B5 1.5px, #FFF5F7 1.5px);
          background-size: 40px 40px;
          background-position: 0 0, 20px 20px;
        }
      `}</style>
    </main>
  );
}