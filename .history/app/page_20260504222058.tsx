"use client";

import React, { useRef, useState, useEffect } from 'react';
import { db } from '@/lib/db';
import { useLiveQuery } from 'dexie-react-hook';
import { Camera, Trash2, Download, Heart, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function Photobooth() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);

  const photos = useLiveQuery(() => db.photos.orderBy('createdAt').reverse().toArray());

  // Inisialisasi Kamera
  useEffect(() => {
    async function setupCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { aspectRatio: 3/4 }, audio: false });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setIsStreaming(true);
        }
      } catch (err) {
        console.error("Error akses kamera: ", err);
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
        context.drawImage(videoRef.current, 0, 0);
        
        canvasRef.current.toBlob(async (blob) => {
          if (blob) {
            await db.photos.add({
              blob,
              createdAt: new Date()
            });
            confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 }, colors: ['#FF69B4', '#FFB6C1', '#87CEEB'] });
          }
        }, 'image/png');
      }
    }
  };

  const deletePhoto = async (id: number) => {
    await db.photos.delete(id);
  };

  return (
    <main className="min-h-screen bg-[#FFF0F5] p-4 md:p-8 font-sans">
      {/* Header Lucu */}
      <div className="max-w-4xl mx-auto text-center mb-8">
        <h1 className="text-4xl font-bold text-[#FF69B4] flex justify-center items-center gap-2">
          <Sparkles /> Girly Photobooth <Heart fill="#FF69B4" />
        </h1>
        <p className="text-[#DB7093] mt-2">Tangkap momen cantikmu hari ini! ✨</p>
      </div>

      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Area Preview Kamera */}
        <div className="relative group">
          <div className="relative rounded-[2rem] overflow-hidden border-8 border-white shadow-2xl bg-white aspect-[3/4]">
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              className="w-full h-full object-cover scale-x-[-1]" 
            />
            
            {/* Overlay Countdown */}
            {countdown !== null && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-sm">
                <span className="text-9xl font-bold text-white drop-shadow-lg animate-ping">
                  {countdown}
                </span>
              </div>
            )}

            {/* Tombol Capture */}
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2">
              <button 
                onClick={takePhoto}
                disabled={countdown !== null}
                className="bg-gradient-to-r from-[#FF69B4] to-[#FF1493] p-5 rounded-full text-white shadow-xl hover:scale-110 transition-transform active:scale-95 disabled:opacity-50"
              >
                <Camera size={32} />
              </button>
            </div>
          </div>
          {/* Ornamen Mewah */}
          <div className="absolute -top-4 -right-4 bg-white p-3 rounded-full shadow-lg text-[#FF69B4] animate-bounce">
            <Heart fill="currentColor" size={24} />
          </div>
        </div>

        {/* Galeri Foto (IndexedDB) */}
        <div className="bg-white/50 backdrop-blur-md rounded-[2rem] p-6 border border-white shadow-xl overflow-y-auto max-h-[700px]">
          <h2 className="text-2xl font-semibold text-[#DB7093] mb-4 flex items-center gap-2">
            Hasil Fotomu 📸
          </h2>
          
          <div className="grid grid-cols-2 gap-4">
            {photos?.map((photo) => (
              <div key={photo.id} className="relative group rounded-xl overflow-hidden border-4 border-white shadow-md bg-pink-50">
                <img 
                  src={URL.createObjectURL(photo.blob)} 
                  alt="Captured" 
                  className="w-full h-full object-cover aspect-[3/4]"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                  <button 
                    onClick={() => deletePhoto(photo.id!)}
                    className="p-2 bg-red-500 rounded-full text-white hover:bg-red-600"
                  >
                    <Trash2 size={20} />
                  </button>
                  <a 
                    href={URL.createObjectURL(photo.blob)} 
                    download={`photo-${photo.id}.png`}
                    className="p-2 bg-blue-500 rounded-full text-white hover:bg-blue-600"
                  >
                    <Download size={20} />
                  </a>
                </div>
              </div>
            ))}
          </div>

          {photos?.length === 0 && (
            <div className="text-center py-20 text-gray-400 italic">
              Belum ada foto. Yuk, pose dulu!
            </div>
          )}
        </div>
      </div>

      <canvas ref={canvasRef} className="hidden" />

      {/* Global CSS for Animations */}
      <style jsx global>{`
        body {
          background-image: radial-gradient(#FFC0CB 1px, transparent 1px);
          background-size: 20px 20px;
        }
      `}</style>
    </main>
  );
}