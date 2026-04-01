import { useRef, useEffect, useCallback } from 'react';

interface WebcamFeedProps {
  onVideoReady: (video: HTMLVideoElement) => void;
}

const WebcamFeed = ({ onVideoReady }: WebcamFeedProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadeddata = () => {
          onVideoReady(videoRef.current!);
        };
      }
    } catch (err) {
      console.error('Camera access denied:', err);
    }
  }, [onVideoReady]);

  useEffect(() => {
    startCamera();
    return () => {
      if (videoRef.current?.srcObject) {
        (videoRef.current.srcObject as MediaStream).getTracks().forEach(t => t.stop());
      }
    };
  }, [startCamera]);

  return (
    <video
      ref={videoRef}
      autoPlay
      playsInline
      muted
      className="fixed inset-0 w-full h-full object-cover -scale-x-100"
      style={{ zIndex: 0 }}
    />
  );
};

export default WebcamFeed;
