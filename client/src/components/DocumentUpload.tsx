import React, { useRef, useState } from 'react';
import { Camera, Upload, X } from 'lucide-react';

interface DocumentUploadProps {
    onDocumentCapture: (base64: string, type: string) => void;
    documentType?: string;
    initialImage?: string;
}

const DocumentUpload: React.FC<DocumentUploadProps> = ({ onDocumentCapture, documentType = 'ID_CARD', initialImage = '' }) => {
    const [preview, setPreview] = useState<string>(initialImage);

    // Sync preview if initialImage changes (e.g. from auto-fill)
    React.useEffect(() => {
        if (initialImage) {
            setPreview(initialImage);
        }
    }, [initialImage]);

    const [showCamera, setShowCamera] = useState(false);
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const streamRef = useRef<MediaStream | null>(null);

    const startCamera = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'environment' }
            });
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                streamRef.current = stream;
                setShowCamera(true);
            }
        } catch (err) {
            console.error('Error accessing camera:', err);
            alert('Could not access camera. Please use file upload instead.');
        }
    };

    const stopCamera = () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
        setShowCamera(false);
    };

    const capturePhoto = () => {
        if (videoRef.current && canvasRef.current) {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const ctx = canvas.getContext('2d');
            if (ctx) {
                ctx.drawImage(video, 0, 0);
                const base64 = canvas.toDataURL('image/jpeg', 0.8);
                setPreview(base64);
                onDocumentCapture(base64, documentType);
                stopCamera();
            }
        }
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64 = reader.result as string;
                setPreview(base64);
                onDocumentCapture(base64, documentType);
            };
            reader.readAsDataURL(file);
        }
    };

    const clearDocument = () => {
        setPreview('');
        onDocumentCapture('', documentType);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    return (
        <div className="space-y-4">
            {!preview && !showCamera && (
                <div className="flex gap-2">
                    <button
                        type="button"
                        onClick={startCamera}
                        className="flex-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center justify-center gap-2"
                    >
                        <Camera className="h-4 w-4" />
                        Capture Photo
                    </button>
                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="flex-1 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 flex items-center justify-center gap-2"
                    >
                        <Upload className="h-4 w-4" />
                        Upload File
                    </button>
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*,.pdf"
                        onChange={handleFileUpload}
                        className="hidden"
                    />
                </div>
            )}

            {showCamera && (
                <div className="relative">
                    <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        className="w-full rounded border border-gray-300"
                    />
                    <canvas ref={canvasRef} className="hidden" />
                    <div className="flex gap-2 mt-2">
                        <button
                            type="button"
                            onClick={capturePhoto}
                            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                        >
                            Capture
                        </button>
                        <button
                            type="button"
                            onClick={stopCamera}
                            className="flex-1 px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}

            {preview && (
                <div className="relative">
                    <img src={preview} alt="Document preview" className="w-full rounded border border-gray-300" />
                    <button
                        type="button"
                        onClick={clearDocument}
                        className="absolute top-2 right-2 p-1 bg-red-600 text-white rounded-full hover:bg-red-700"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>
            )}
        </div>
    );
};

export default DocumentUpload;
