"use client";

import React, { useRef, useState, useEffect } from 'react';
import { db } from '@/lib/db';
import { useLiveQuery } from 'dexie-react-hooks';
import { Camera, Crown, RefreshCw, Star, Smile, Heart } from 'lucide-react';
import confetti from 'canvas-confetti';
import { PhotoFrame } from '@/components/PhotoFrame'; // Import komponen baru

export default function JepretBox() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const photos = useLiveQuery(() => db.photos.orderBy('createdAt').reverse().toArray());

  const setupCamera = async () => {
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { aspectRatio: { ideal: 3/4 }, facingMode: "user" }, 
        audio: false 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play();
          setIsStreaming(true);
        };
      }
    } catch (err) {
      setCameraError("Kamera belum aktif, cek izin browser ya! ✨");
    }
  };

  useEffect(() => { setupCamera(); }, []);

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
      
      // LOGIKA FRAME UNTUK HASIL DOWNLOAD (Sama mewah dengan komponen)
      const p = 60;
      const footer = 200;
      canvasRef.current.width = vWidth + (p * 2);
      canvasRef.current.height = vHeight + p + footer;

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);

      ctx.save();
      ctx.translate(canvasRef.current.width - p, p);
      ctx.scale(-1, 1);
      ctx.drawImage(video, 0, 0, vWidth, vHeight);
      ctx.restore();

      ctx.textAlign = "center";
      ctx.fillStyle = "#2D2D2D";
      ctx.font = "bold 80px sans-serif";
      ctx.fillText("JEPRET", canvasRef.current.width / 2, vHeight + p + 90);
      ctx.fillStyle = "#FF69B4";
      ctx.font = "italic 80px serif";
      ctx.fillText("Box", (canvasRef.current.width / 2) + 160, vHeight + p + 90);

      canvasRef.current.toBlob(async (blob) => {
        if (blob) {
          await db.photos.add({ blob, createdAt: new Date() });
          confetti({ particleCount: 150, spread: 80 });
        }
      }, 'image/png');
    }
  };

  return (
    <main className="min-h-screen bg-[#fafafa] relative overflow-hidden font-sans">
      {/* Background Decor */}
      <div className="absolute top-[-10%] right-[-5%] text-pink-100 opacity-50 animate-pulse -z-10">
        <Heart size={400} fill="currentColor" />
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12 relative z-10">
        <header className="flex flex-col items-center mb-16 text-center">
          <Crown className="text-yellow-400 mb-2" size={32} fill="currentColor" />
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter text-neutral-800 uppercase italic">
            Jepret<span className="text-pink-500">Box</span>
          </h1>
          <p className="mt-4 text-neutral-500 font-medium tracking-[0.3em] uppercase text-[10px] bg-white px-4 py-1 rounded-full shadow-sm">
            Premium Digital Photomatics
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* CAMERA SECTION */}
          <div className="lg:col-span-7 flex justify-center">
            <div className="relative p-4 bg-white/40 backdrop-blur-md rounded-[3rem] border border-white shadow-2xl w-full max-w-[500px]">
              <div className="relative rounded-[2.5rem] overflow-hidden border-[8px] border-white bg-neutral-900 aspect-[3/4]">
                <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover scale-x-[-1]" />
                {countdown !== null && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/10 backdrop-blur-sm">
                    <span className="text-[12rem] font-black text-white italic animate-pulse">{countdown}</span>
                  </div>
                )}
              </div>
              <div className="flex justify-center mt-8 pb-4">
                <button onClick={takePhoto} disabled={countdown !== null} className="bg-white p-5 rounded-full border border-neutral-100 shadow-xl active:scale-90 transition-all hover:bg-pink-50">
                   <Camera size={40} className="text-neutral-800" />
                </button>
              </div>
            </div>
          </div>

          {/* GALLERY SECTION */}
          <div className="lg:col-span-5">
            <div className="bg-white/60 backdrop-blur-xl rounded-[3rem] p-8 border border-white shadow-2xl min-h-[500px]">
              <h2 className="text-2xl font-bold text-neutral-800 mb-8 tracking-tight">Gallery ✨</h2>
              
              <div className="grid grid-cols-2 gap-6 overflow-y-auto max-h-[600px] pr-2 custom-scrollbar">
                {photos?.map((photo) => (
                  <PhotoFrame 
                    key={photo.id} 
                    photo={photo} 
                    onDelete={(id) => db.photos.delete(id)} 
                  />
                ))}
                
                {photos?.length === 0 && (
                  <div className="col-span-2 text-center py-20 text-neutral-300 italic text-sm">
                    No memories captured yet...
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      <canvas ref={canvasRef} className="hidden" />
    </main>
  );
}