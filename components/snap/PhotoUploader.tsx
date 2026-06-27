'use client';
import { useRef, useState, useCallback, useEffect } from 'react';
import { Camera, Upload, X, RotateCcw, ImageIcon } from 'lucide-react';

interface PhotoUploaderProps {
  onImageSelected: (base64: string, preview: string) => void;
}

type Mode = 'idle' | 'camera' | 'preview';

export function PhotoUploader({ onImageSelected }: PhotoUploaderProps) {
  const [mode, setMode] = useState<Mode>('idle');
  const [preview, setPreview] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const galleryRef = useRef<HTMLInputElement>(null);

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  useEffect(() => {
    if (mode !== 'camera') stopStream();
    return () => stopStream();
  }, [mode, stopStream]);

  const startCamera = useCallback(async (facing: 'environment' | 'user' = 'environment') => {
    setCameraError(null);
    stopStream();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setMode('camera');
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      setCameraError(
        msg.includes('Permission') || msg.includes('NotAllowed')
          ? 'Camera permission denied. Allow camera access in your browser, or use Upload Photo.'
          : msg.includes('NotFound')
          ? 'No camera detected. Use Upload Photo instead.'
          : 'Camera unavailable. Try Upload Photo.'
      );
    }
  }, [stopStream]);

  const capturePhoto = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d')?.drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    stopStream();
    setPreview(dataUrl);
    setMode('preview');
    onImageSelected(dataUrl.split(',')[1], dataUrl);
  }, [onImageSelected, stopStream]);

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setPreview(result);
      setMode('preview');
      onImageSelected(result.split(',')[1], result);
    };
    reader.readAsDataURL(file);
  };

  const reset = () => { setPreview(null); setCameraError(null); setMode('idle'); };

  // ── Preview ──────────────────────────────────────────────
  if (mode === 'preview' && preview) {
    return (
      <div className="relative rounded-2xl overflow-hidden border border-white/[0.08] group">
        <img src={preview} alt="Meal preview" className="w-full aspect-video object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <button
          onClick={reset}
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/60 backdrop-blur flex items-center justify-center text-white hover:bg-black/80 transition-colors"
        >
          <X size={15} />
        </button>
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
          <span className="text-xs text-white/80 bg-black/40 backdrop-blur px-2.5 py-1 rounded-full">
            Photo selected
          </span>
          <button
            onClick={reset}
            className="text-xs text-white/70 bg-black/40 backdrop-blur px-2.5 py-1 rounded-full hover:text-white transition-colors flex items-center gap-1"
          >
            <RotateCcw size={10} /> Retake
          </button>
        </div>
      </div>
    );
  }

  // ── Live Camera ──────────────────────────────────────────
  if (mode === 'camera') {
    return (
      <div className="relative rounded-2xl overflow-hidden bg-black border border-white/[0.08]">
        <video ref={videoRef} autoPlay playsInline muted className="w-full aspect-video object-cover" />
        <canvas ref={canvasRef} className="hidden" />
        {/* Viewfinder corners */}
        <div className="absolute inset-6 pointer-events-none">
          {['top-0 left-0 border-t-2 border-l-2 rounded-tl', 'top-0 right-0 border-t-2 border-r-2 rounded-tr',
            'bottom-0 left-0 border-b-2 border-l-2 rounded-bl', 'bottom-0 right-0 border-b-2 border-r-2 rounded-br'
          ].map((cls, i) => (
            <div key={i} className={`absolute w-5 h-5 border-primary ${cls}`} />
          ))}
        </div>
        {/* Controls */}
        <div className="absolute bottom-0 inset-x-0 p-5 flex items-center justify-between bg-gradient-to-t from-black/80 to-transparent">
          <button onClick={reset} className="w-10 h-10 rounded-full bg-white/10 backdrop-blur flex items-center justify-center text-white hover:bg-white/20 transition-colors">
            <X size={18} />
          </button>
          <button
            onClick={capturePhoto}
            className="w-16 h-16 rounded-full bg-white flex items-center justify-center shadow-2xl hover:scale-105 active:scale-95 transition-transform"
          >
            <div className="w-12 h-12 rounded-full border-2 border-slate-300" />
          </button>
          <button
            onClick={() => { const n = facingMode === 'environment' ? 'user' : 'environment'; setFacingMode(n); startCamera(n); }}
            className="w-10 h-10 rounded-full bg-white/10 backdrop-blur flex items-center justify-center text-white hover:bg-white/20 transition-colors"
          >
            <RotateCcw size={18} />
          </button>
        </div>
      </div>
    );
  }

  // ── Idle ─────────────────────────────────────────────────
  return (
    <div className="space-y-3">
      {cameraError && (
        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-400">
          {cameraError}
        </div>
      )}

      {/* Drop zone */}
      <div
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          const file = e.dataTransfer.files?.[0];
          if (file?.type.startsWith('image/')) handleFile(file);
        }}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        className={`relative rounded-2xl border-2 border-dashed transition-all duration-200 cursor-pointer overflow-hidden ${
          isDragging
            ? 'border-primary bg-primary/5 scale-[1.01]'
            : 'border-white/[0.10] bg-[#141414] hover:border-white/[0.18] hover:bg-[#161616]'
        }`}
        style={{ minHeight: 220 }}
        onClick={() => galleryRef.current?.click()}
      >
        {/* Background grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />

        <div className="relative flex flex-col items-center justify-center gap-4 py-14 px-6 text-center">
          <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-colors ${
            isDragging ? 'bg-primary/20' : 'bg-white/[0.05]'
          }`}>
            <ImageIcon size={28} className={isDragging ? 'text-primary' : 'text-slate-400'} />
          </div>
          <div>
            <p className="text-white font-semibold text-sm">
              {isDragging ? 'Drop your photo here' : 'Drop a photo here'}
            </p>
            <p className="text-slate-500 text-xs mt-1">or use the buttons below</p>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-slate-600">
            <span className="px-2 py-0.5 rounded-full bg-white/[0.04] border border-white/[0.06]">JPEG</span>
            <span className="px-2 py-0.5 rounded-full bg-white/[0.04] border border-white/[0.06]">PNG</span>
            <span className="px-2 py-0.5 rounded-full bg-white/[0.04] border border-white/[0.06]">WEBP</span>
            <span className="text-slate-700">· max 5MB</span>
          </div>
        </div>
      </div>

      {/* Action buttons */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => startCamera('environment')}
          className="flex items-center justify-center gap-2.5 py-3 rounded-xl bg-primary text-black font-semibold text-sm hover:bg-primary-dark active:scale-[0.98] transition-all"
        >
          <Camera size={17} />
          Open Camera
        </button>
        <button
          type="button"
          onClick={() => galleryRef.current?.click()}
          className="flex items-center justify-center gap-2.5 py-3 rounded-xl bg-white/[0.06] border border-white/[0.08] text-white text-sm font-medium hover:bg-white/[0.09] active:scale-[0.98] transition-all"
        >
          <Upload size={16} />
          Upload Photo
        </button>
      </div>

      <input ref={galleryRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); e.target.value = ''; }} />
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}
