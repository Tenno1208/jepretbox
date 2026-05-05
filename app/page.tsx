"use client";

import React, { useRef, useState, useEffect } from 'react';
import { db } from '@/lib/db';
import { useLiveQuery } from 'dexie-react-hooks';
import { Camera, Crown, Sparkles, Heart, Stars } from 'lucide-react';
import confetti from 'canvas-confetti';
import { PhotoFrame } from '@/components/PhotoFrame';

export default function JepretBox() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [flash, setFlash] = useState(false);

  const photos = useLiveQuery(() => db.photos.orderBy('createdAt').reverse().toArray());

  const setupCamera = async () => {
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { aspectRatio: { ideal: 3 / 4 }, facingMode: 'user' },
        audio: false,
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play();
          setIsStreaming(true);
        };
      }
    } catch {
      setCameraError('Kamera belum aktif, cek izin browser ya! ✨');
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
          setFlash(true);
          setTimeout(() => setFlash(false), 400);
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
      const p = 60;
      const footer = 200;
      canvasRef.current.width = vWidth + p * 2;
      canvasRef.current.height = vHeight + p + footer;
      ctx.fillStyle = '#fff0f5';
      ctx.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      ctx.save();
      ctx.translate(canvasRef.current.width - p, p);
      ctx.scale(-1, 1);
      ctx.drawImage(video, 0, 0, vWidth, vHeight);
      ctx.restore();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#2D2D2D';
      ctx.font = 'bold italic 80px serif';
      ctx.fillText('Jepret', canvasRef.current.width / 2 - 60, vHeight + p + 90);
      ctx.fillStyle = '#e75480';
      ctx.fillText('Box', canvasRef.current.width / 2 + 120, vHeight + p + 90);
      canvasRef.current.toBlob(async (blob) => {
        if (blob) {
          await db.photos.add({ blob, createdAt: new Date() });
          confetti({
            particleCount: 200,
            spread: 100,
            colors: ['#ff85a1', '#ffd6e0', '#e0b4ff', '#ffb347', '#fff'],
            shapes: ['circle', 'square'],
          });
        }
      }, 'image/png');
    }
  };

  return (
    <main
      className="min-h-screen relative overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, #fff5f8 0%, #fef0ff 40%, #f0f4ff 100%)',
        fontFamily: "'Georgia', serif",
      }}
    >
      {/* ── Decorative blobs ── */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-32 -left-32 w-[500px] h-[500px] rounded-full opacity-30"
          style={{ background: 'radial-gradient(circle, #ffb6c1 0%, transparent 70%)' }} />
        <div className="absolute top-1/2 -right-40 w-[600px] h-[600px] rounded-full opacity-20"
          style={{ background: 'radial-gradient(circle, #c8a4f8 0%, transparent 70%)' }} />
        <div className="absolute -bottom-40 left-1/3 w-[500px] h-[500px] rounded-full opacity-20"
          style={{ background: 'radial-gradient(circle, #ffd6e7 0%, transparent 70%)' }} />

        {/* Floating sparkles */}
        {[...Array(12)].map((_, i) => (
          <div
            key={i}
            className="absolute animate-pulse"
            style={{
              left: `${8 + i * 8}%`,
              top: `${10 + ((i * 37) % 80)}%`,
              animationDelay: `${i * 0.4}s`,
              animationDuration: `${2 + (i % 3)}s`,
              opacity: 0.25,
              fontSize: i % 3 === 0 ? '18px' : i % 3 === 1 ? '12px' : '10px',
            }}
          >
            {i % 3 === 0 ? '✦' : i % 3 === 1 ? '✿' : '★'}
          </div>
        ))}
      </div>

      <div className="max-w-7xl mx-auto px-6 py-10 relative z-10">

        {/* ── HEADER ── */}
        <header className="text-center mb-12 relative">
          {/* Crown row */}
          <div className="flex justify-center items-center gap-3 mb-2">
            <span className="text-[#e0b4ff] text-xl">✦</span>
            <Crown size={28} className="text-yellow-400 drop-shadow-md" fill="currentColor" />
            <span className="text-[#e0b4ff] text-xl">✦</span>
          </div>

          {/* Main title */}
          <h1
            className="text-[clamp(3.5rem,10vw,7rem)] font-black leading-none tracking-tighter"
            style={{ fontFamily: "'Georgia', serif" }}
          >
            <span
              className="italic"
              style={{
                background: 'linear-gradient(135deg, #d63384 0%, #e75480 50%, #c2185b 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              Jepret
            </span>
            <span
              className="not-italic"
              style={{
                background: 'linear-gradient(135deg, #9c27b0 0%, #7b1fa2 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              Box
            </span>
          </h1>

          {/* Subtitle badge */}
          <div className="inline-flex items-center gap-2 mt-3 px-5 py-2 rounded-full text-[10px] font-bold tracking-[0.35em] uppercase text-[#b5527a]"
            style={{ background: 'rgba(255,182,193,0.3)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,182,193,0.5)' }}>
            <span>🎀</span>
            <span>Premium Digital Photomatics</span>
            <span>🎀</span>
          </div>

          {/* Decorative dots row */}
          <div className="flex justify-center gap-2 mt-4">
            {['#ffb6c1','#c8a4f8','#ff85a1','#c8a4f8','#ffb6c1'].map((c,i) => (
              <div key={i} className="w-2 h-2 rounded-full" style={{ backgroundColor: c }} />
            ))}
          </div>
        </header>

        {/* ── MAIN GRID ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">

          {/* ── CAMERA ── */}
          <div className="lg:col-span-7 flex justify-center">
            <div className="w-full max-w-[480px]">
              {/* Camera card */}
              <div
                className="relative rounded-[3rem] p-5"
                style={{
                  background: 'rgba(255,255,255,0.6)',
                  backdropFilter: 'blur(20px)',
                  border: '2px solid rgba(255,182,193,0.5)',
                  boxShadow: '0 20px 60px rgba(230,90,140,0.12), 0 0 0 1px rgba(255,255,255,0.8) inset',
                }}
              >
                {/* Top ribbon accent */}
                <div className="absolute -top-[1px] left-1/2 -translate-x-1/2 px-6 py-1 rounded-b-xl text-[9px] font-black tracking-[0.3em] text-white uppercase"
                  style={{ background: 'linear-gradient(90deg, #e75480, #9c27b0)' }}>
                  Live Preview ✦
                </div>

                {/* Viewport */}
                <div
                  className="relative overflow-hidden mt-2"
                  style={{
                    borderRadius: '2rem',
                    border: '6px solid white',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                    aspectRatio: '3/4',
                    background: '#1a1128',
                  }}
                >
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                    style={{ transform: 'scaleX(-1)' }}
                  />

                  {/* Error state */}
                  {cameraError && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6"
                      style={{ background: 'linear-gradient(135deg, #fff0f5, #f3e5f5)' }}>
                      <span className="text-5xl mb-4">📸</span>
                      <p className="text-[#e75480] font-bold text-sm">{cameraError}</p>
                    </div>
                  )}

                  {/* Countdown overlay */}
                  {countdown !== null && (
                    <div className="absolute inset-0 flex items-center justify-center"
                      style={{ background: 'rgba(0,0,0,0.15)', backdropFilter: 'blur(2px)' }}>
                      <span
                        className="font-black italic animate-bounce"
                        style={{
                          fontSize: '10rem',
                          lineHeight: 1,
                          background: 'linear-gradient(135deg, #ff85a1, #e0b4ff)',
                          WebkitBackgroundClip: 'text',
                          WebkitTextFillColor: 'transparent',
                          filter: 'drop-shadow(0 4px 20px rgba(230,90,140,0.4))',
                        }}
                      >
                        {countdown}
                      </span>
                    </div>
                  )}

                  {/* Flash */}
                  {flash && (
                    <div className="absolute inset-0 bg-white animate-ping pointer-events-none" />
                  )}

                  {/* Viewfinder corner deco */}
                  {['top-3 left-3','top-3 right-3','bottom-3 left-3','bottom-3 right-3'].map((pos,i) => (
                    <div key={i} className={`absolute ${pos} w-5 h-5 opacity-60`}
                      style={{
                        borderTop: i < 2 ? '2px solid #ffb6c1' : 'none',
                        borderBottom: i >= 2 ? '2px solid #ffb6c1' : 'none',
                        borderLeft: i % 2 === 0 ? '2px solid #ffb6c1' : 'none',
                        borderRight: i % 2 === 1 ? '2px solid #ffb6c1' : 'none',
                        borderRadius: i === 0 ? '4px 0 0 0' : i === 1 ? '0 4px 0 0' : i === 2 ? '0 0 0 4px' : '0 0 4px 0',
                      }} />
                  ))}
                </div>

                {/* Shutter button */}
                <div className="flex justify-center mt-6 pb-2 gap-4 items-center">
                  <span className="text-[#e0b4ff] text-lg animate-pulse">✦</span>
                  <button
                    onClick={takePhoto}
                    disabled={countdown !== null || !isStreaming}
                    className="relative group/btn transition-all duration-200 active:scale-90 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {/* Outer ring */}
                    <div
                      className="w-20 h-20 rounded-full flex items-center justify-center"
                      style={{
                        background: 'white',
                        boxShadow: '0 0 0 4px #ffb6c1, 0 8px 32px rgba(231,84,128,0.3)',
                      }}
                    >
                      {/* Inner gradient circle */}
                      <div
                        className="w-14 h-14 rounded-full flex items-center justify-center group-hover/btn:scale-95 transition-transform"
                        style={{ background: 'linear-gradient(135deg, #e75480, #9c27b0)' }}
                      >
                        <Camera size={24} className="text-white" />
                      </div>
                    </div>
                    {/* Jepret label */}
                    <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[9px] font-black tracking-[0.3em] text-[#e75480] uppercase whitespace-nowrap">
                      Jepret! 📸
                    </span>
                  </button>
                  <span className="text-[#ffb6c1] text-lg animate-pulse" style={{ animationDelay: '0.5s' }}>✿</span>
                </div>
              </div>

              {/* Tip text */}
              <p className="text-center text-[10px] text-[#c77fa0] font-bold tracking-[0.25em] uppercase mt-8">
                ✦ pose yang cantik ya bestie ✦
              </p>
            </div>
          </div>

          {/* ── GALLERY ── */}
          <div className="lg:col-span-5">
            <div
              className="rounded-[3rem] p-7"
              style={{
                background: 'rgba(255,255,255,0.55)',
                backdropFilter: 'blur(20px)',
                border: '2px solid rgba(255,182,193,0.35)',
                boxShadow: '0 20px 60px rgba(200,164,248,0.1)',
                minHeight: 520,
              }}
            >
              {/* Gallery header */}
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-black tracking-tight text-neutral-800 italic" style={{ fontFamily: 'Georgia, serif' }}>
                    Gallery
                  </h2>
                  <p className="text-[9px] font-bold tracking-[0.3em] text-[#c8a4f8] uppercase mt-0.5">
                    ✦ your memories ✦
                  </p>
                </div>
                <div className="w-10 h-10 rounded-2xl flex items-center justify-center text-lg"
                  style={{ background: 'linear-gradient(135deg, #ffd6e7, #e8d5f5)' }}>
                  ✨
                </div>
              </div>

              {/* Photo count badge */}
              {photos && photos.length > 0 && (
                <div className="mb-4 inline-flex items-center gap-1 px-3 py-1 rounded-full text-[9px] font-black tracking-widest uppercase"
                  style={{ background: 'linear-gradient(90deg,#ffb6c155,#c8a4f855)', color: '#9c27b0', border: '1px solid #c8a4f866' }}>
                  <Heart size={8} fill="currentColor" />
                  {photos.length} foto tersimpan
                </div>
              )}

              {/* Grid */}
              <div className="grid grid-cols-2 gap-5 overflow-y-auto max-h-[600px] pr-1"
                style={{ scrollbarWidth: 'thin', scrollbarColor: '#ffb6c1 transparent' }}>
                {photos?.map((photo) => (
                  <PhotoFrame
                    key={photo.id}
                    photo={photo}
                    onDelete={(id) => db.photos.delete(id)}
                  />
                ))}

                {photos?.length === 0 && (
                  <div className="col-span-2 py-20 flex flex-col items-center gap-3 text-center">
                    <span className="text-6xl opacity-40">📸</span>
                    <p className="text-neutral-400 italic text-sm font-medium">
                      No memories yet...
                    </p>
                    <p className="text-[10px] text-neutral-300 tracking-widest uppercase font-bold">
                      Mulai jepret yuk! ✦
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ── FOOTER ── */}
        <footer className="text-center mt-16 pb-6">
          <div className="flex justify-center gap-2 mb-3">
            {['#ffb6c1','#c8a4f8','#ff85a1','#ffd6e7','#e0b4ff'].map((c,i) => (
              <div key={i} className="w-1.5 h-1.5 rounded-full animate-pulse"
                style={{ backgroundColor: c, animationDelay: `${i*0.2}s` }} />
            ))}
          </div>
          <p className="text-[10px] font-black tracking-[0.4em] uppercase"
            style={{ color: '#c8a4f8' }}>
            ✦ JepretBox · Premium Digital Photomatics · 2026 ✦
          </p>
        </footer>
      </div>

      <canvas ref={canvasRef} className="hidden" />
    </main>
  );
}