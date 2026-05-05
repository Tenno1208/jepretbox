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

  // Akses Kamera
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

  // LOGIKA CAPTURE DENGAN FRAME OTOMATIS
  const capture = () => {
    if (canvasRef.current && videoRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (!ctx) return;

      const video = videoRef.current;
      const imgWidth = video.videoWidth;
      const imgHeight = video.videoHeight;
      const framePadding = 50; 
      const footerHeight = 150; 

      // Set Ukuran Canvas (Foto + Bingkai)
      canvasRef.current.width = imgWidth + (framePadding * 2);
      canvasRef.current.height = imgHeight + framePadding + footerHeight;

      // 1. Gambar Background Putih
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);

      // 2. Gambar Foto (Efek Mirror)
      ctx.save();
      ctx.translate(canvasRef.current.width - framePadding, framePadding);
      ctx.scale(-1, 1);
      ctx.drawImage(video, 0, 0, imgWidth, imgHeight);
      ctx.restore();

      // 3. Tambah Tulisan JepretBox di Frame Bawah
      ctx.fillStyle = "#FF69B4";
      ctx.font = "bold 60px Arial";
      ctx.textAlign = "center";
      ctx.fillText("JepretBox ✨", canvasRef.current.width / 2, imgHeight + framePadding + 80);
      
      ctx.font = "italic 30px Arial";
      ctx.fillStyle = "#DB7093";
      ctx.fillText("Foto Lucu, Kenangan Gemes!", canvasRef.current.width / 2, imgHeight + framePadding + 120);

      // 4. Tambah Sticker di Pojok Foto
      ctx.font = "50px Arial";
      ctx.fillText("💖", framePadding + 60, framePadding + 70);
      ctx.fillText("⭐", imgWidth + framePadding - 60, framePadding + 70);

      // Simpan sebagai Blob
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
  };

  return (
    <main className="min-h-screen bg-[#FFF5F7] p-4 md:p-10 relative overflow-x-hidden selection:bg-[#FF89B5] selection:text-white">
      
      {/* Background Ornaments */}
      <div className="absolute top-10 left-10 text-[#FFB6C1] opacity-20 animate-pulse -z-10">
        <Star size={100} fill="currentColor" />
      </div>

      {/* Header */}
      <div className="max-w-4xl mx-auto text-center mb-16 relative z-10">
        <div className="inline-block relative">
          <Crown className="text-[#FFD700] absolute -top-10 -left-10 rotate-[-25deg] filter drop-shadow-md animate-pulse" size={50} fill="#FFD700" />
          <h1 className="text-7xl md:text-8xl font-black tracking-tighter">
            <span className="text-[#2D2D2D]">Jepret</span>
            <span className="text-white drop-shadow-[4px_4px_0px_#FF89B5] italic">Box</span>
          </h1>
        </div>
        <div className="mt-4 flex justify-center">
            <div className="bg-white px-6 py-2 rounded-full border-2 border-[#FF89B5] text-[#DB7093] font-bold shadow-md uppercase tracking-widest text-sm">
                ✨ Foto Lucu, Kenangan Gemes! ✨
            </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 relative z-10 items-start">
        
        {/* AREA KAMERA (VIEWER PHOTOMATICS) */}
        <div className="flex justify-center">
          <div className="relative p-6 bg-white rounded-[2rem] shadow-[25px_25px_0px_#FFB6C1] border-2 border-pink-100 w-full max-w-[450px] aspect-[3/5] flex flex-col items-center">
            
            {/* Viewfinder Kamera */}
            <div className="relative w-full aspect-[3/4] overflow-hidden rounded-xl bg-gray-100 border-4 border-pink-50 flex items-center justify-center">
              {cameraError ? (
                <button onClick={setupCamera} className="bg-[#FF69B4] text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2">
                  <RefreshCw size={20} /> Refresh
                </button>
              ) : !isStreaming ? (
                <div className="text-[#FF89B5] font-bold animate-pulse text-center p-4">Loading Kamera...</div>
              ) : null}

              <video ref={videoRef} autoPlay playsInline muted className={`w-full h-full object-cover scale-x-[-1] ${isStreaming ? 'block' : 'hidden'}`} />
              
              {/* Countdown */}
              {countdown !== null && (
                <div className="absolute inset-0 flex items-center justify-center bg-white/20 backdrop-blur-sm z-30">
                  <span className="text-[12rem] font-black text-white drop-shadow-2xl animate-ping">{countdown}</span>
                </div>
              )}
            </div>

            {/* Area Bawah Frame Preview */}
            <div className="flex-1 flex flex-col items-center justify-center text-[#FF69B4]">
               <Smile size={32} className="mb-1" />
               <span className="font-black text-xl tracking-tighter italic">JepretBox Photobooth</span>
            </div>

            {/* Tombol Shutter */}
            <button 
              onClick={takePhoto}
              disabled={countdown !== null}
              className="absolute -bottom-8 bg-gradient-to-tr from-[#FF1493] to-[#FFB6C1] p-7 rounded-full border-[10px] border-white shadow-2xl active:scale-90 transition-all"
            >
              <Camera size={40} className="text-white" />
            </button>
          </div>
        </div>

        {/* AREA GALERI (HASIL JADI) */}
        <div className="bg-white/80 backdrop-blur-xl rounded-[3rem] p-8 border-4 border-white shadow-2xl">
          <h2 className="text-3xl font-black text-[#2D2D2D] mb-8 flex items-center gap-3">
            MY GEMS <Heart className="text-[#FF69B4] fill-[#FF69B4]" size={28} />
          </h2>
          
          <div className="grid grid-cols-2 gap-6 overflow-y-auto pr-2 custom-scrollbar max-h-[600px]">
            {photos?.map((photo) => (
              <div key={photo.id} className="group relative rounded-xl overflow-hidden border-4 border-white shadow-lg transition-all hover:scale-[1.03]">
                <img src={URL.createObjectURL(photo.blob)} alt="Captured" className="w-full object-cover" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                  <button onClick={() => db.photos.delete(photo.id!)} className="p-3 bg-red-500 rounded-full text-white shadow-lg"><Trash2 size={20}/></button>
                  <a href={URL.createObjectURL(photo.blob)} download={`JepretBox-${photo.id}.png`} className="p-3 bg-[#FF69B4] rounded-full text-white shadow-lg"><Download size={20}/></a>
                </div>
              </div>
            ))}
          </div>

          {photos?.length === 0 && (
            <div className="text-center py-20 opacity-20 italic font-bold text-xl uppercase">Ayo foto dulu! ✨</div>
          )}
        </div>
      </div>

      <canvas ref={canvasRef} className="hidden" />

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar { width: 8px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #f1f1f1; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #FF89B5; border-radius: 10px; }
        body {
          background-image: radial-gradient(#FFB6C1 1px, transparent 1px);
          background-size: 30px 30px;
        }
      `}</style>
    </main>
  );
}