import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Camera, CheckCircle, XCircle } from 'lucide-react';

export default function WebcamCapture({ onCapture, buttonText = "Capture Photo" }) {
    const [stream, setStream] = useState(null);
    const [capturing, setCapturing] = useState(false);
    const [error, setError] = useState('');
    const [location, setLocation] = useState(null);
    const [preview, setPreview] = useState(null);
    const videoRef = useRef(null);
    const canvasRef = useRef(null);

    // Sync stream to video element
    useEffect(() => {
        if (videoRef.current && stream) {
            videoRef.current.srcObject = stream;
        }
    }, [stream]);

    const startCamera = useCallback(async () => {
        try {
            setError('');
            const mediaStream = await navigator.mediaDevices.getUserMedia({
                video: { width: 640, height: 480 }
            });

            setStream(mediaStream);
            setPreview(null);

            // Get geolocation
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                    (position) => {
                        setLocation({
                            latitude: position.coords.latitude,
                            longitude: position.coords.longitude
                        });
                    },
                    (err) => {
                        setError('Unable to get location. Please enable location services.');
                    }
                );
            }
        } catch (err) {
            setError('Unable to access camera. Please grant camera permissions.');
        }
    }, []);

    const stopCamera = useCallback(() => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            setStream(null);
        }
    }, [stream]);

    const handleRetake = () => {
        setPreview(null);
        startCamera();
    };

    const captureImage = useCallback(() => {
        if (!videoRef.current || !canvasRef.current) return;

        setCapturing(true);

        const video = videoRef.current;
        const canvas = canvasRef.current;

        // Ensure video is ready and has dimensions
        if (video.readyState < 2 || video.videoWidth === 0) {
            setError('Camera is still loading. Please wait a moment and try again.');
            setCapturing(false);
            return;
        }

        const context = canvas.getContext('2d');

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0);

        // Convert to base64
        const imageData = canvas.toDataURL('image/jpeg', 0.9);
        setPreview(imageData);

        // Stop camera immediately to release it
        stopCamera();

        // Call parent callback with image and location
        if (onCapture) {
            onCapture(imageData, location);
        }

        setCapturing(false);
    }, [location, onCapture, stopCamera]);

    return (
        <div className="space-y-4">
            {/* Video Preview */}
            <div className="relative bg-slate-900 rounded-lg overflow-hidden aspect-video">
                {preview ? (
                    <img
                        src={preview}
                        alt="Capture preview"
                        className="w-full h-full object-cover"
                    />
                ) : stream ? (
                    <>
                        <video
                            ref={videoRef}
                            autoPlay
                            playsInline
                            muted
                            onCanPlay={() => {
                                if (videoRef.current) videoRef.current.play().catch(e => console.error("Video play failed", e));
                            }}
                            onLoadedMetadata={() => console.log('Video metadata loaded')}
                            className="w-full h-full object-cover"
                        />
                        {/* Overlay */}
                        <div className="absolute inset-0 border-4 border-primary-500/50 pointer-events-none">
                            <div className="absolute top-4 left-4 right-4 flex justify-between items-start">
                                <div className="bg-black/50 backdrop-blur-sm px-3 py-2 rounded-lg">
                                    <div className="flex items-center gap-2 text-white text-sm">
                                        <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                                        Recording
                                    </div>
                                </div>
                                {location && (
                                    <div className="bg-black/50 backdrop-blur-sm px-3 py-2 rounded-lg">
                                        <div className="flex items-center gap-2 text-white text-sm">
                                            <CheckCircle className="w-4 h-4 text-green-400" />
                                            Location acquired
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="w-full h-full flex items-center justify-center">
                        <div className="text-center text-slate-400">
                            <Camera className="w-16 h-16 mx-auto mb-4 opacity-50" />
                            <p>Camera not active</p>
                        </div>
                    </div>
                )}
            </div>

            {/* Hidden canvas for capture */}
            <canvas ref={canvasRef} className="hidden" />

            {/* Error Message */}
            {error && (
                <div className="alert alert-error text-white">
                    <XCircle className="w-5 h-5" />
                    <span>{error}</span>
                </div>
            )}

            {/* Controls */}
            <div className="flex gap-3">
                {!stream && !preview ? (
                    <button
                        onClick={startCamera}
                        className="btn btn-primary flex-1 gap-2"
                    >
                        <Camera className="w-5 h-5" />
                        Start Camera
                    </button>
                ) : preview ? (
                    <button
                        onClick={handleRetake}
                        className="btn btn-outline flex-1 gap-2"
                    >
                        <Camera className="w-5 h-5" />
                        Retake Photo
                    </button>
                ) : (
                    <>
                        <button
                            onClick={captureImage}
                            disabled={capturing || !location}
                            className="btn btn-primary flex-1 gap-2"
                        >
                            {capturing ? (
                                <>
                                    <span className="loading loading-spinner"></span>
                                    Capturing...
                                </>
                            ) : (
                                <>
                                    <Camera className="w-5 h-5" />
                                    {buttonText}
                                </>
                            )}
                        </button>
                        <button
                            onClick={stopCamera}
                            className="btn btn-outline"
                        >
                            Cancel
                        </button>
                    </>
                )}
            </div>

            {!location && stream && (
                <div className="text-sm text-amber-600 flex items-center gap-2">
                    <span className="loading loading-spinner loading-xs"></span>
                    Acquiring location...
                </div>
            )}
        </div>
    );
}
