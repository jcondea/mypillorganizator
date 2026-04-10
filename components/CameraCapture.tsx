import React, { useRef, useEffect, useCallback } from 'react';
import { t } from '../i18n';

interface CameraCaptureProps {
  onPhotoTaken: (photo: File) => void;
  onCancel: () => void;
}

const CameraCapture: React.FC<CameraCaptureProps> = ({ onPhotoTaken, onCancel }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let stream: MediaStream | null = null;
    
    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.error("Error accessing camera:", err);
        alert(t('cameraError'));
        onCancel();
      }
    };
    startCamera();

    return () => {
      stream?.getTracks().forEach(track => track.stop());
    };
  }, [onCancel]);

  const handleCapture = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (video && canvas) {
      const context = canvas.getContext('2d');
      if (context) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
        
        canvas.toBlob(blob => {
          if (blob) {
            const photoFile = new File([blob], "prescription.jpg", { type: "image/jpeg" });
            onPhotoTaken(photoFile);
          }
        }, 'image/jpeg');
      }
    }
  }, [onPhotoTaken]);

  return (
    <div className="w-full max-w-lg mx-auto bg-black rounded-lg overflow-hidden shadow-lg relative">
      <video ref={videoRef} autoPlay playsInline className="w-full h-auto" />
      <canvas ref={canvasRef} className="hidden" />
      <div className="absolute bottom-0 left-0 right-0 p-4 bg-black bg-opacity-50 flex justify-center items-center gap-4">
        <button
          onClick={handleCapture}
          className="p-4 bg-white rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-black focus:ring-white"
          aria-label={t('takePhoto')}
        >
          <div className="w-8 h-8 bg-white border-4 border-black rounded-full"></div>
        </button>
        <button 
          onClick={onCancel} 
          className="absolute right-4 text-white bg-slate-700 bg-opacity-70 px-3 py-1 rounded-md text-sm hover:bg-slate-600"
        >
          {t('cancel')}
        </button>
      </div>
    </div>
  );
};

export default CameraCapture;