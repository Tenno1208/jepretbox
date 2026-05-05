"use client";

import React, { useRef, useState, useEffect } from 'react';
import { db } from '@/lib/db';
import { useLiveQuery } from 'dexie-react-hooks';
import { Camera, Trash2, Download, Heart, Sparkles, Crown, RefreshCw, Star, Smile, X } from 'lucide-react';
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
      setCameraError("Akses kamera ditolak. Pastikan HTTPS aktif! ✨");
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
      const ctx = canvasRef.current.getContext('2d');
      if (!ctx) return;

      const video = videoRef.current;
      const vWidth = video.videoWidth;
      const vHeight = video.videoHeight;
      
      // Ukuran Frame Estetik (Portrait Strip Style)
      const p = 60; // Padding
      const footer = 200; // Footer untuk logo
      canvasRef.current.width = vWidth + (p * 2);
      canvasRef.current.height = vHeight + p + footer;

      // 1. Background Frame (Gradient Mewah / Tekstur Kertas)
      const grad = ctx.createLinearGradient(0, 0, 0, canvasRef.current.height);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(1, '#fff5f7');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);

      // 2. Border Dalam (Double Line)
      ctx.strokeStyle = '#FFB6C1';
      ctx.lineWidth = 2;
      ctx.strokeRect(20, 20, canvasRef.current.width - 40, canvasRef.current.height - 40);

      // 3. Gambar Foto (Mirror)
      ctx.save();
      ctx.translate(canvasRef.current.width - p, p);
      ctx.scale(-1, 1);
      // Shadow untuk foto agar terlihat menempel
      ctx.shadowColor = "rgba(0,0,0,0.1)";
      ctx.shadowBlur = 20;
      ctx.drawImage(video, 0, 0, vWidth, vHeight);
      ctx.restore();

      // 4. Dekorasi Tipografi (Modern Clean)
      ctx.shadowBlur = 0;
      ctx.textAlign = "center";
      
      // Text Logo Utama
      ctx.fillStyle = "#2D2D2D";
      ctx.font = "bold 80px sans-serif";
      ctx.fillText("JEPRET", canvasRef.current.width / 2, vHeight + p + 90);
      
      ctx.fillStyle = "#FF69B4";
      ctx.font = "italic 80px serif";
      ctx.fillText("Box", (canvasRef.current.width / 2) + 160, vHeight + p + 90);

      // Slogan Kecil
      ctx.fillStyle = "#DB7093";
      ctx.font = "bold 24px sans-serif";
      ctx.letterSpacing = "4px";
      ctx.fillText("• EST. 2026 • PHOTOBOOTH KONTEN •", canvasRef.current.width / 2, vHeight + p + 140);

      // Sticker Aksesoris
      ctx.font = "50px serif";
      ctx.fillText("✨", p + 40, p + 60);
      ctx.fillText("🎀", vWidth + p - 40, vHeight + p - 20);

      canvasRef.current.toBlob(async (blob) => {
        if (blob) {
          await db.photos.add({ blob, createdAt: new Date() });
          confetti({ particleCount: 150, spread: 80, origin: { y: 0.7 } });
        }
      }, 'image/png');
    }
  };

  return (
    <main className="min-h-screen bg-[#fafafa] relative overflow-hidden font-sans">
      
      {/* Background Ornaments (Animated) */}
      <div className="absolute top-[-10%] right-[-5%] text-pink-100 opacity-50 animate-float-slow">
        <Heart size={400} fill="currentColor" />
      </div>
      <div className="absolute bottom-[-5%] left-[-5%] text-pink-50 opacity-40 animate-float">
        <Star size={300} fill="currentColor" />
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12 relative z-10">
        
        {/* Header Section */}
        <header className="flex flex-col items-center mb-16">
          <div className="flex items-center gap-4 mb-2">
            <div className="h-[2px] w-12 bg-pink-300"></div>
            <Crown className="text-yellow-400" size={32} fill="currentColor" />
            <div className="h-[2px] w-12 bg-pink-300"></div>
          </div>
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter text-neutral-800 uppercase italic">
            Jepret<span className="text-pink-500">Box</span>
          </h1>
          <p className="mt-4 text-neutral-500 font-medium tracking-[0.3em] uppercase text-xs md:text-sm bg-white px-4 py-1 rounded-full shadow-sm border border-neutral-100">
            Premium Digital Photomatics ✨
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* CAMERA SECTION (8 columns) */}
          <div className="lg:col-span-7 flex justify-center">
            <div className="relative group p-4 bg-white/40 backdrop-blur-md rounded-[3rem] border border-white shadow-2xl overflow-hidden">
              {/* Outer Glow */}
              <div className="absolute inset-0 bg-gradient-to-br from-pink-200/20 to-purple-200/20 pointer-events-none"></div>
              
              <div className="relative rounded-[2.5rem] overflow-hidden border-[8px] border-white shadow-inner bg-neutral-900 aspect-[3/4] w-full max-w-[500px]">
                <video 
                  ref={videoRef} 
                  autoPlay 
                  playsInline 
                  muted 
                  className={`w-full h-full object-cover scale-x-[-1] transition-opacity duration-700 ${isStreaming ? 'opacity-100' : 'opacity-40'}`} 
                />
                
                {/* Visual Feedback on Capture */}
                <div className={`absolute inset-0 bg-white z-40 pointer-events-none transition-opacity duration-100 ${countdown === 0 ? 'opacity-100' : 'opacity-0'}`}></div>

                {/* Countdown Overlay */}
                {countdown !== null && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/10 backdrop-blur-[2px] z-30">
                    <span className="text-[14rem] font-black text-white drop-shadow-2xl animate-pulse italic">{countdown}</span>
                  </div>
                )}

                {/* Camera UI Overlay */}
                <div className="absolute inset-0 border-[40px] border-transparent group-hover:border-white/5 transition-all duration-500 pointer-events-none"></div>
              </div>

              {/* Shutter Button Dock */}
              <div className="flex justify-center mt-8 pb-4">
                <button 
                  onClick={takePhoto}
                  disabled={countdown !== null}
                  className="group relative"
                >
                  <div className="absolute inset-0 bg-pink-400 rounded-full blur-2xl opacity-20 group-hover:opacity-40 transition-opacity"></div>
                  <div className="relative bg-white p-6 rounded-full border border-neutral-100 shadow-xl active:scale-90 transition-all">
                    <div className="bg-neutral-800 p-4 rounded-full text-white group-hover:bg-pink-500 transition-colors">
                      <Camera size={40} strokeWidth={1.5} />
                    </div>
                  </div>
                </button>
              </div>
            </div>
          </div>

          {/* GALLERY SECTION (5 columns) */}
          <div className="lg:col-span-5 h-full">
            <div className="bg-white/60 backdrop-blur-xl rounded-[3rem] p-8 border border-white shadow-2xl h-full flex flex-col min-h-[600px]">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-2xl font-bold text-neutral-800 tracking-tight flex items-center gap-2">
                    Gallery <Heart size={18} className="text-pink-500 fill-pink-500" />
                  </h2>
                  <p className="text-[10px] text-neutral-400 uppercase tracking-widest mt-1">Stored Locally in Browser</p>
                </div>
                <div className="bg-neutral-800 text-white px-4 py-1 rounded-full text-[10px] font-bold tracking-tighter">
                  {photos?.length || 0} ITEMS
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 overflow-y-auto pr-2 custom-scrollbar flex-1 pb-4">
                {photos?.map((photo) => (
                  <div key={photo.id} className="group relative rounded-2xl overflow-hidden border-2 border-white shadow-md hover:shadow-xl transition-all hover:-translate-y-1">
                    <img src={URL.createObjectURL(photo.blob)} alt="Captured" className="w-full object-cover" />
                    
                    {/* Action Overlay */}
                    <div className="absolute inset-0 bg-neutral-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-3 backdrop-blur-[2px]">
                      <button 
                        onClick={() => db.photos.delete(photo.id!)}
                        className="w-12 h-12 bg-white/10 hover:bg-red-500 rounded-full flex items-center justify-center text-white transition-colors border border-white/20"
                      >
                        <Trash2 size={20} />
                      </button>
                      <a 
                        href={URL.createObjectURL(photo.blob)} 
                        download={`JepretBox_${photo.id}.png`}
                        className="w-12 h-12 bg-white hover:bg-pink-500 rounded-full flex items-center justify-center text-neutral-800 hover:text-white transition-all shadow-lg"
                      >
                        <Download size={20} />
                      </a>
                    </div>
                  </div>
                ))}

                {photos?.length === 0 && (
                  <div className="col-span-2 flex flex-col items-center justify-center py-20 text-neutral-300">
                    <Smile size={48} strokeWidth={1} className="mb-4" />
                    <p className="text-xs font-medium uppercase tracking-[0.2em]">No memories yet</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <canvas ref={canvasRef} className="hidden" />

      <style jsx global>{`
        @keyframes float {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          50% { transform: translate(-20px, 30px) rotate(5deg); }
        }
        @keyframes float-slow {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          50% { transform: translate(30px, -40px) rotate(-10deg); }
        }
        .animate-float { animation: float 12s ease-in-out infinite; }
        .animate-float-slow { animation: float-slow 18s ease-in-out infinite; }
        
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e5e5e5; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #FFB6C1; }

        body {
          background-color: #fafafa;
          color: #2D2D2D;
          -webkit-font-smoothing: antialiased;
        }
      `}</style>
    </main>
  );
}