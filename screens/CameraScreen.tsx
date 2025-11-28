
import React, { useRef, useEffect, useState, useCallback } from 'react';
import { X, ZapOff, RotateCcw, Image as ImageIcon } from 'lucide-react';

interface CameraScreenProps {
  onCapture: (imageSrc: string) => void;
  onClose: () => void;
}

const CameraScreen: React.FC<CameraScreenProps> = ({ onCapture, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [streamStarted, setStreamStarted] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');

  const stopStream = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
  };

  const startCamera = useCallback(async () => {
    stopStream();
    setStreamStarted(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: false,
        video: { 
          facingMode: facingMode,
          // Ask for high resolution, browser will provide best native aspect ratio (usually 4:3)
          width: { ideal: 4096 },
          height: { ideal: 2160 }
        } 
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        // Wait for video to be ready to play to confirm stream
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play().then(() => setStreamStarted(true));
        };
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      // Fallback handled in UI
    }
  }, [facingMode]);

  useEffect(() => {
    startCamera();
    return () => {
      stopStream();
    };
  }, [startCamera]);

  const switchCamera = () => {
    setFacingMode(prev => prev === 'environment' ? 'user' : 'environment');
  };

  const takePhoto = () => {
    if (videoRef.current && canvasRef.current && streamStarted) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');

      if (!ctx) return;

      // USE FULL NATIVE RESOLUTION
      // Instead of cropping to screen size, we capture exactly what the camera sensor sees.
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      // Handle mirroring for front camera
      if (facingMode === 'user') {
          ctx.translate(canvas.width, 0);
          ctx.scale(-1, 1);
      }

      // Draw the full video frame starting at 0,0
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
      onCapture(dataUrl);

    } else {
        // Fallback for demo if camera fails
        onCapture('https://picsum.photos/1080/1920');
    }
  };

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col">
      {/* Top Bar */}
      <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-20">
        <button onClick={onClose} className="w-10 h-10 rounded-full bg-black/40 text-white flex items-center justify-center backdrop-blur-sm">
          <X size={24} />
        </button>
        <button className="w-10 h-10 rounded-full bg-black/40 text-white flex items-center justify-center backdrop-blur-sm">
          <ZapOff size={24} />
        </button>
      </div>

      {/* Viewfinder 
          Using bg-black to show letterboxing nicely.
          Using object-contain ensures we see the full FOV without cropping.
      */}
      <div className="flex-1 relative bg-black flex items-center justify-center overflow-hidden">
        {!streamStarted && (
           <div className="absolute inset-0 flex items-center justify-center text-white/50 z-10">
             <p>Iniciando cámara...</p>
           </div>
        )}
        <video 
          ref={videoRef} 
          autoPlay 
          playsInline 
          muted
          className={`max-w-full max-h-full w-full h-full object-contain ${facingMode === 'user' ? 'scale-x-[-1]' : ''}`}
        />
        <canvas ref={canvasRef} className="hidden" />
      </div>

      {/* Controls */}
      <div className="h-48 bg-black flex flex-col justify-center px-8 pb-8 z-20">
        <div className="flex items-center justify-between">
          <button className="w-12 h-12 rounded-full bg-gray-800 flex items-center justify-center text-white hover:bg-gray-700 active:scale-95 transition-transform">
             <ImageIcon size={24} />
          </button>

          {/* Shutter Button */}
          <button 
            onClick={takePhoto}
            disabled={!streamStarted}
            className="w-20 h-20 rounded-full border-4 border-white/30 flex items-center justify-center relative group"
          >
            <div className={`w-16 h-16 bg-white rounded-full transition-transform duration-100 ${streamStarted ? 'group-active:scale-90' : 'opacity-50'}`} />
          </button>

          <button 
            onClick={switchCamera}
            className="w-12 h-12 rounded-full bg-gray-800 flex items-center justify-center text-white hover:bg-gray-700 active:scale-95 transition-transform"
          >
            <RotateCcw size={24} />
          </button>
        </div>
        <p className="text-white/40 text-xs text-center mt-6">Foto Completa</p>
      </div>
    </div>
  );
};

export default CameraScreen;
