import React, { useState, useRef } from 'react';
import ReactCrop, { type Crop, centerCrop, makeAspectCrop } from 'react-image-crop';
import { t } from '../i18n';

interface ImageCropperProps {
  imageSrc: string;
  onCropComplete: (croppedImageBase64: string) => void;
  onCancel: () => void;
}

// Helper to get the cropped image as a base64 string
function getCroppedImg(image: HTMLImageElement, crop: Crop): Promise<string> {
    const canvas = document.createElement('canvas');
    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;
    canvas.width = crop.width;
    canvas.height = crop.height;
    const ctx = canvas.getContext('2d');

    if (!ctx) {
        return Promise.reject(new Error('Failed to get 2D context'));
    }

    const pixelRatio = window.devicePixelRatio || 1;
    canvas.width = crop.width * pixelRatio;
    canvas.height = crop.height * pixelRatio;
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    ctx.imageSmoothingQuality = 'high';

    ctx.drawImage(
        image,
        crop.x * scaleX,
        crop.y * scaleY,
        crop.width * scaleX,
        crop.height * scaleY,
        0,
        0,
        crop.width,
        crop.height
    );

    return new Promise((resolve) => {
        resolve(canvas.toDataURL('image/jpeg', 0.9));
    });
}

const ImageCropper: React.FC<ImageCropperProps> = ({ imageSrc, onCropComplete, onCancel }) => {
    const [crop, setCrop] = useState<Crop>();
    const [completedCrop, setCompletedCrop] = useState<Crop>();
    const imgRef = useRef<HTMLImageElement>(null);

    function onImageLoad(e: React.SyntheticEvent<HTMLImageElement>) {
        const { width, height } = e.currentTarget;
        // Pre-select a centered crop area
        const initialCrop = centerCrop(
            makeAspectCrop(
                {
                    unit: '%',
                    width: 90,
                },
                16 / 9, // Let's use a wide aspect ratio to start
                width,
                height
            ),
            width,
            height
        );
        setCrop(initialCrop);
        setCompletedCrop(initialCrop);
    }

    const handleCrop = async () => {
        if (completedCrop && imgRef.current) {
            try {
                const croppedImageBase64 = await getCroppedImg(imgRef.current, completedCrop);
                onCropComplete(croppedImageBase64);
            } catch (error) {
                console.error('Cropping failed:', error);
                // Optionally handle error, maybe show a message
            }
        }
    };

    return (
        <div className="w-full max-w-2xl text-center p-4 sm:p-8">
            <h2 className="text-xl font-semibold text-slate-800 mb-2">{t('cropTitle')}</h2>
            <p className="text-sm text-slate-600 mb-4">{t('cropInstructions')}</p>

            <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-4" role="alert">
                <div className="flex">
                    <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-yellow-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 3.001-1.742 3.001H4.42c-1.53 0-2.493-1.667-1.743-3.001l5.58-9.92zM10 13a1 1 0 100-2 1 1 0 000 2zm-1-4a1 1 0 011-1h.01a1 1 0 110 2H10a1 1 0 01-1-1z" clipRule="evenodd" />
                    </svg>
                    </div>
                    <div className="ml-3 text-left">
                        <p className="text-sm text-yellow-800">
                            <strong className="font-bold">{t('privacyNoticeTitle')}:</strong> {t('privacyNoticeText')}
                        </p>
                    </div>
                </div>
            </div>
            
            <div className="bg-slate-200 p-2 rounded-lg mb-4 flex justify-center">
                <ReactCrop
                    crop={crop}
                    onChange={c => setCrop(c)}
                    onComplete={c => setCompletedCrop(c)}
                    aspect={undefined} // Freeform crop
                >
                    <img ref={imgRef} src={imageSrc} onLoad={onImageLoad} alt="Prescription to crop" style={{ maxHeight: '60vh', objectFit: 'contain' }}/>
                </ReactCrop>
            </div>
            <div className="flex justify-center gap-4">
                <button
                    onClick={onCancel}
                    className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-md hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500"
                >
                    {t('cancel')}
                </button>
                <button
                    onClick={handleCrop}
                    disabled={!completedCrop || completedCrop.width === 0}
                    className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-teal-600 hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 disabled:bg-slate-400"
                >
                    {t('cropButton')}
                </button>
            </div>
        </div>
    );
};

export default ImageCropper;