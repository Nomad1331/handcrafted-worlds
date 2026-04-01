import { useState, useEffect, useCallback, useRef } from 'react';
import { HandLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';

export interface HandData {
  landmarks: { x: number; y: number; z: number }[];
  isPinching: boolean;
  pinchPosition: { x: number; y: number; z: number };
}

export interface HandTrackingResult {
  hands: HandData[];
  isLoading: boolean;
  error: string | null;
}

const THUMB_TIP = 4;
const INDEX_TIP = 8;
const PINCH_THRESHOLD = 0.06;

function distance(a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }) {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2 + (a.z - b.z) ** 2);
}

function midpoint(a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }) {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: (a.z + b.z) / 2 };
}

export function useHandTracking(video: HTMLVideoElement | null): HandTrackingResult {
  const [hands, setHands] = useState<HandData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const handLandmarkerRef = useRef<HandLandmarker | null>(null);
  const rafRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(-1);

  const initHandLandmarker = useCallback(async () => {
    try {
      const vision = await FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm'
      );
      const handLandmarker = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
          delegate: 'GPU',
        },
        runningMode: 'VIDEO',
        numHands: 2,
        minHandDetectionConfidence: 0.5,
        minHandPresenceConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });
      handLandmarkerRef.current = handLandmarker;
      setIsLoading(false);
    } catch (err) {
      console.error('Hand tracking init error:', err);
      setError('Failed to initialize hand tracking');
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    initHandLandmarker();
    return () => {
      cancelAnimationFrame(rafRef.current);
      handLandmarkerRef.current?.close();
    };
  }, [initHandLandmarker]);

  useEffect(() => {
    if (!video || !handLandmarkerRef.current || isLoading) return;

    const detect = () => {
      if (!handLandmarkerRef.current || !video || video.readyState < 2) {
        rafRef.current = requestAnimationFrame(detect);
        return;
      }

      const now = performance.now();
      if (now === lastTimeRef.current) {
        rafRef.current = requestAnimationFrame(detect);
        return;
      }
      lastTimeRef.current = now;

      try {
        const result = handLandmarkerRef.current.detectForVideo(video, now);
        const handResults: HandData[] = (result.landmarks || []).map((lm) => {
          const thumb = lm[THUMB_TIP];
          const index = lm[INDEX_TIP];
          const dist = distance(thumb, index);
          const isPinching = dist < PINCH_THRESHOLD;
          const pinchPos = midpoint(thumb, index);
          return {
            landmarks: lm,
            isPinching,
            pinchPosition: pinchPos,
          };
        });
        setHands(handResults);
      } catch {
        // skip frame errors
      }

      rafRef.current = requestAnimationFrame(detect);
    };

    rafRef.current = requestAnimationFrame(detect);
    return () => cancelAnimationFrame(rafRef.current);
  }, [video, isLoading]);

  return { hands, isLoading, error };
}
