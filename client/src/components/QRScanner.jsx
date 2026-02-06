import React, { useState, useRef, useEffect } from 'react';
import jsQR from 'jsqr';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const QRScanner = ({ onScan, onClose }) => {
  const [scanning, setScanning] = useState(true);
  const [error, setError] = useState(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    let animationId;
    let stream;

    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' }
        });

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
          requestAnimationFrame(tick);
        }
      } catch (err) {
        console.error('Camera error:', err);
        setError('Unable to access camera. Please check permissions.');
        toast.error('Camera access denied');
      }
    };

    const tick = () => {
      if (videoRef.current && canvasRef.current && scanning) {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');

        if (video.readyState === video.HAVE_ENOUGH_DATA) {
          canvas.height = video.videoHeight;
          canvas.width = video.videoWidth;
          context.drawImage(video, 0, 0, canvas.width, canvas.height);
          
          const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
          const code = jsQR(imageData.data, imageData.width, imageData.height);

          if (code) {
            handleQRCode(code.data);
            return;
          }
        }

        animationId = requestAnimationFrame(tick);
      }
    };

    const handleQRCode = (data) => {
      setScanning(false);
      toast.success('QR Code scanned!');

      // Parse QR data
      try {
        const qrData = JSON.parse(data);
        
        if (qrData.shipmentId) {
          if (onScan) {
            onScan(qrData);
          } else {
            navigate(`/shipment/${qrData.shipmentId}`);
          }
        }
      } catch {
        // If not JSON, treat as shipment ID
        if (onScan) {
          onScan({ shipmentId: data });
        } else {
          navigate(`/verify/${data}`);
        }
      }

      stopCamera();
    };

    const stopCamera = () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };

    startCamera();

    return () => {
      stopCamera();
    };
  }, [scanning, onScan, navigate]);

  const handleClose = () => {
    setScanning(false);
    if (onClose) onClose();
    else navigate(-1);
  };

  return (
    <div className="qr-scanner-overlay">
      <div className="max-w-md w-full mx-4">
        <div className="bg-white rounded-lg p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Scan QR Code</h2>
            <button
              onClick={handleClose}
              className="text-gray-500 hover:text-gray-700"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {error ? (
            <div className="text-center py-8">
              <p className="text-red-600 mb-4">{error}</p>
              <button onClick={handleClose} className="btn btn-secondary">
                Close
              </button>
            </div>
          ) : (
            <div className="relative">
              <video
                ref={videoRef}
                className="w-full rounded-lg"
                playsInline
              />
              <canvas ref={canvasRef} className="hidden" />
              
              <div className="qr-scanner-box absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-primary-500"></div>
                <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-primary-500"></div>
                <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-primary-500"></div>
                <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-primary-500"></div>
              </div>

              <p className="text-center text-gray-600 mt-4">
                Position QR code within the frame
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default QRScanner;
