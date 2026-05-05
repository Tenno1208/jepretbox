"use client";

import React, { useRef, useState, useEffect } from 'react';
import { db } from '@/lib/db';
import { useLiveQuery } from 'dexie-react-hooks';
import { Camera, Trash2, Download, Heart, Sparkles, Crown, RefreshCw, Star, Smile } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function JepretBox() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const photos = useLiveQuery(() => db.photos.orderBy('createdAt').reverse().toArray());

  const setupCamera = async () => {
    setCameraError(null);
    setIsStreaming(false);
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach(track => track.stop());
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { aspectRatio: { ideal: 3/4 }, facingMode: "user" }, 
        audio: false 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play().catch(console.error);
          setIsStreaming(true);
        };
      }
    } catch (err: any) {
      setCameraError("Kamera belum aktif nih, cek izin browser ya! ✨");
    }
  };

  useEffect(() => {
    setupCamera();
  }, []);

  const takePhoto = () => {
    if (!isStreaming || countdown !== null) return;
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
        context.translate(canvasRef.current.width, 0);
        context.scale(-1, 1);
        context.drawImage(videoRef.current, 0, 0);
        canvasRef.current.toBlob(async (blob) => {
          if (blob) {
            await db.photos.add({ blob, createdAt: new Date() });
            confetti({ 
              particleCount: 150, spread: 70, origin: { y: 0.6 },
              colors: ['#FFB6C1', '#FF69B4', '#FFFFFF', '#FFD700'] 
            });
          }
        }, 'image/png');
      }
    }
  };

  return (
    <main className="min-h-screen bg-[#FFF0F5] p-4 md:p-10 relative overflow-hidden selection:bg-[#FF89B5] selection:text-white">
      
      {/* --- BACKGROUND ORNAMENTS --- */}
      <div className="absolute top-10 left-10 text-[#FFB6C1] opacity-20 animate-pulse">
        <Star size={100} fill="currentColor" />
      </div>
      <div className="absolute bottom-20 right-10 text-[#FFB6C1] opacity-20 animate-bounce">
        <Heart size={120} fill="currentColor" />
      </div>

      {/* --- HEADER SECTION --- */}
      <div className="max-w-4xl mx-auto text-center mb-12 relative z-10">
        <div className="inline-block relative">
          <div className="absolute -top-10 -right-10 bg-white p-2 rounded-full shadow-lg rotate-12 animate-bounce">
            <Smile className="text-[#FF69B4]" size={32} />
          </div>
          <Crown className="text-[#FFD700] absolute -top-10 -left-10 rotate-[-25deg] filter drop-shadow-md animate-pulse" size={50} fill="#FFD700" />
          <h1 className="text-7xl md:text-8xl font-black tracking-tighter">
            <span className="text-[#2D2D2D]">Jepret</span>
            <span className="text-white drop-shadow-[4px_4px_0px_#FF89B5] italic">Box</span>
          </h1>
        </div>
        
        <div className="mt-6 inline-flex items-center gap-3 bg-white/80 backdrop-blur-md px-8 py-3 rounded-2xl border-2 border-[#FF89B5] shadow-xl transform hover:scale-105 transition-transform cursor-default">
          <Sparkles className="text-[#FFD700] animate-spin" size={20} />
          <span className="text-[#DB7093] font-bold text-lg tracking-widest uppercase">Foto Lucu, Kenangan Gemes!</span>
          <Sparkles className="text-[#FFD700] animate-spin" size={20} />
        </div>
      </div>

      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 relative z-10">
        
        {/* --- CAMERA BOX (MEWAH) --- */}
        <div className="relative group">
          <div className="absolute inset-0 bg-gradient-to-r from-[#FFB6C1] to-[#FF69B4] rounded-[4rem] blur-2xl opacity-30 group-hover:opacity-50 transition-opacity"></div>
          
          <div className="relative rounded-[3.5rem] overflow-hidden border-[12px] border-white shadow-[20px_20px_0px_rgba(255,137,181,0.3)] bg-white aspect-[3/4] flex items-center justify-center">
            
            {cameraError ? (
              <div className="bg-pink-50 p-10 rounded-3xl text-center border-2 border-dashed border-[#FF89B5]">
                <p className="text-[#DB7093] font-black text-xl mb-6">{cameraError}</p>
                <button onClick={setupCamera} className="bg-[#FF69B4] text-white px-8 py-4 rounded-2xl flex items-center gap-3 font-black shadow-[0_5px_0_#C71585] active:translate-y-1 active:shadow-none transition-all">
                  <RefreshCw size={24} /> REFRESH KAMERA
                </button>
              </div>
            ) : !isStreaming ? (
              <div className="text-center">
                <div className="w-20 h-20 border-8 border-[#FFB6C1] border-t-[#FF69B4] rounded-full animate-spin mb-4 mx-auto"></div>
                <p className="text-[#FF89B5] font-black animate-pulse">SIAP-SIAP CANTIK...</p>
              </div>
            ) : null}

            <video ref={videoRef} autoPlay playsInline muted className={`w-full h-full object-cover scale-x-[-1] ${isStreaming ? 'block' : 'hidden'}`} />
            
            {/* COUNTDOWN OVERLAY */}
            {countdown !== null && (
              <div className="absolute inset-0 flex items-center justify-center bg-white/20 backdrop-blur-md z-30">
                <span className="text-[15rem] font-black text-white drop-shadow-[0_10px_20px_rgba(0,0,0,0.2)] animate-ping">
                  {countdown}
                </span>
              </div>
            )}

            {/* SHUTTER BUTTON */}
            <div className={`absolute bottom-10 left-1/2 -translate-x-1/2 z-40 ${isStreaming ? 'block' : 'hidden'}`}>
              <button 
                onClick={takePhoto}
                disabled={countdown !== null}
                className="relative group active:scale-90 transition-transform"
              >
                <div className="absolute inset-0 bg-white rounded-full blur-xl opacity-50 group-hover:opacity-100"></div>
                <div className="relative bg-gradient-to-tr from-[#FF1493] to-[#FFB6C1] p-8 rounded-full border-8 border-white shadow-2xl">
                  <Camera size={48} className="text-white drop-shadow-md" />
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* --- GALLERY BOX (CLEAN & MEWAH) --- */}
        <div className="bg-white/70 backdrop-blur-xl rounded-[3.5rem] p-10 border-4 border-white shadow-2xl flex flex-col">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-4xl font-black text-[#2D2D2D] tracking-tighter flex items-center gap-3">
              MY PHOTOS <Heart className="text-[#FF69B4] fill-[#FF69B4] animate-bounce" size={32} />
            </h2>
            <div className="bg-[#FF89B5] text-white px-4 py-1 rounded-full font-bold text-sm">
              {photos?.length || 0} GEMS
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-6 overflow-y-auto pr-4 custom-scrollbar max-h-[600px]">
            {photos?.map((photo) => (
              <div key={photo.id} className="group relative rounded-3xl overflow-hidden border-8 border-white shadow-lg transform hover:rotate-2 hover:scale-[1.02] transition-all bg-pink-50">
                <img src={URL.createObjectURL(photo.blob)} alt="Captured" className="w-full aspect-[3/4] object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#FF69B4]/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center pb-6 gap-4">
                  <button onClick={() => db.photos.delete(photo.id!)} className="p-4 bg-white/20 backdrop-blur-md border border-white/50 rounded-2xl text-white hover:bg-red-500 transition-colors shadow-xl">
                    <Trash2 size={24} />
                  </button>
                  <a href={URL.createObjectURL(photo.blob)} download={`JepretBox-${photo.id}.png`} className="p-4 bg-white text-[#FF69B4] rounded-2xl hover:bg-[#FF89B5] hover:text-white transition-all shadow-xl font-bold">
                    <Download size={24} />
                  </a>
                </div>
              </div>
            ))}
          </div>

          {photos?.length === 0 && (
            <div className="flex-1 flex flex-col items-center justify-center opacity-30 italic">
              <Camera size={64} className="mb-4" />
              <p className="text-2xl font-bold uppercase tracking-widest">Belum ada foto nih!</p>
            </div>
          )}
        </div>
      </div>

      <canvas ref={canvasRef} className="hidden" />

      {/* --- LUXURY ANIMATIONS & STYLES --- */}
      <style jsx global>{`
        @keyframes float {
          0% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
          100% { transform: translateY(0px); }
        }
        .custom-scrollbar::-webkit-scrollbar { width: 10px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(255,255,255,0.5); border-radius: 20px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { 
          background: linear-gradient(#FFB6C1, #FF69B4); 
          border-radius: 20px; 
          border: 2px solid white;
        }
        body {
          background: 
            radial-gradient(circle at 10% 20%, rgba(255, 182, 193, 0.4) 0%, transparent 20%),
            radial-gradient(circle at 90% 80%, rgba(255, 105, 180, 0.3) 0%, transparent 20%),
            #FFF0F5;
        }
      `}</style>
    </main>
  );
}