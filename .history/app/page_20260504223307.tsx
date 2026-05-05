"use client";

import React, { useRef, useState, useEffect } from 'react';
import { db } from '@/lib/db';
import { useLiveQuery } from 'dexie-react-hooks';
import { Camera, Trash2, Download, Heart, Sparkles, Crown, RefreshCw } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function JepretBox() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const photos = useLiveQuery(() => db.photos.orderBy('createdAt').reverse().toArray());

  // Fungsi Utama Akses Kamera
  const setupCamera = async () => {
    setCameraError(null);
    setIsStreaming(false);

    // Matikan stream sebelumnya jika ada agar tidak bentrok
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach(track => track.stop());
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          aspectRatio: { ideal: 3/4 }, 
          facingMode: "user" 
        }, 
        audio: false 
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        // Pastikan video dimainkan setelah metadata dimuat
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play().catch(console.error);
          setIsStreaming(true);
        };
      }
    } catch (err: any) {
      console.error("Akses kamera ditolak", err);
      if (err.name === 'NotAllowedError') {
        setCameraError("Izin kamera ditolak. Berikan izin di browser HP kamu.");
      } else if (err.name === 'NotFoundError') {
        setCameraError("Kamera tidak ditemukan.");
      } else {
        setCameraError("Gagal membuka kamera. Pastikan menggunakan HTTPS/Ngrok.");
      }
    }
  };

  useEffect(() => {
    setupCamera();
    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
        tracks.forEach(track => track.stop());
      }
    };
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
        
        // Efek Mirror agar seperti kaca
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
              colors: ['#FF89B5', '#2D2D2D', '#FFD700'] 
            });
          }
        }, 'image/png');
      }
    }
  };

  return (
    <main className="min-h-screen bg-[#FFF5F7] p-4 md:p-8 relative overflow-x-hidden">
      
      {/* Header JepretBox */}
      <div className="max-w-4xl mx-auto text-center mb-10 flex flex-col items-center">
        <div className="relative inline-block">
          <Crown className="text-[#FFD700] absolute -top-8 -left-6 rotate-[-20deg] fill-[#FFD700]" size={40} />
          <h1 className="text-6xl md:text-7xl font-black tracking-tight flex items-center">
            <span className="text-[#2D2D2D]">Jepret</span>
            <span className="text-[#FF89B5] drop-shadow-[2px_2px_0px_#2D2D2D]">Box</span>
          </h1>
        </div>
        
        <div className="mt-4 bg-[#FF89B5] text-white px-6 py-1 rounded-full text-sm md:text-lg font-bold shadow-[4px_4px_0px_#2D2D2D] flex items-center gap-2 uppercase">
          Foto Lucu, Kenangan Gemes! <Heart size={16} fill="white" />
        </div>
      </div>

      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10">
        
        {/* Area Kamera */}
        <div className="relative">
          <div className="absolute -top-10 left-0 bg-white border-2 border-[#2D2D2D] px-4 py-2 rounded-2xl font-bold text-[#FF89B5] text-xs shadow-[3px_3px_0px_#2D2D2D] z-20 animate-bounce">
            Jepret, senyum, simpan!
          </div>

          <div className="relative rounded-[3rem] overflow-hidden border-[10px] border-[#2D2D2D] shadow-[15px_15px_0px_#FF89B5] bg-[#fdf2f5] aspect-[3/4] flex items-center justify-center">
            
            {/* Pesan Error & Tombol Refresh Jika Kamera Putih */}
            {cameraError ? (
              <div className="flex flex-col items-center p-6 text-center">
                <p className="text-[#FF89B5] font-black text-lg mb-4">{cameraError}</p>
                <button 
                  onClick={setupCamera}
                  className="bg-[#2D2D2D] text-white px-6 py-3 rounded-full flex items-center gap-2 font-bold shadow-lg active:scale-95"
                >
                  <RefreshCw size={20} /> Aktifkan Kamera
                </button>
              </div>
            ) : !isStreaming ? (
              <div className="flex flex-col items-center animate-pulse">
                <div className="w-16 h-16 border-4 border-[#FF89B5] border-t-transparent rounded-full animate-spin mb-4"></div>
                <p className="text-[#FF89B5] font-bold text-xl uppercase tracking-widest">Loading Kamera...</p>
              </div>
            ) : null}

            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              muted
              className={`w-full h-full object-cover scale-x-[-1] ${isStreaming ? 'block' : 'hidden'}`} 
            />
            
            {/* Countdown Overlay */}
            {countdown !== null && (
              <div className="absolute inset-0 flex items-center justify-center bg-[#FF89B5]/30 backdrop-blur-sm z-10">
                <span className="text-[12rem] font-black text-white drop-shadow-[10px_10px_0px_#2D2D2D]">
                  {countdown}
                </span>
              </div>
            )}

            {/* Tombol Shutter */}
            <div className={`absolute bottom-8 left-1/2 -translate-x-1/2 transition-opacity ${isStreaming ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
              <button 
                onClick={takePhoto}
                disabled={countdown !== null}
                className="bg-[#2D2D2D] p-6 rounded-full text-white hover:scale-110 transition-transform active:scale-95 disabled:opacity-50 group border-4 border-[#FF89B5]"
              >
                <Camera size={40} className="group-hover:rotate-12 transition-transform" />
              </button>
            </div>
          </div>
          
          <Sparkles className="absolute -bottom-6 -right-6 text-[#FFD700]" size={48} />
          <Heart className="absolute top-1/2 -right-10 text-[#FF89B5] fill-[#FF89B5] opacity-50" size={32} />
        </div>

        {/* Galeri Hasil Foto */}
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
              <p className="text-[#2D2D2D]/30 font-black italic text-xl uppercase tracking-tighter">Ayo bergaya! ✨</p>
            </div>
          )}
        </div>
      </div>

      <canvas ref={canvasRef} className="hidden" />

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar { width: 8px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #f1f1f1; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #FF89B5; border-radius: 10px; }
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