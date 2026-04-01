import { useState, useCallback, useEffect, useRef } from 'react';
import WebcamFeed from '@/components/ar/WebcamFeed';
import VoxelScene from '@/components/ar/VoxelScene';
import HUD from '@/components/ar/HUD';
import { useHandTracking } from '@/hooks/useHandTracking';
import { useVoxelStore } from '@/hooks/useVoxelStore';

const Index = () => {
  const [video, setVideo] = useState<HTMLVideoElement | null>(null);
  const { hands, isLoading, error } = useHandTracking(video);
  const { voxels, addVoxel, clearAll, getGhostPosition } = useVoxelStore();

  const wasPinchingRef = useRef(false);
  const [ghostPosition, setGhostPosition] = useState<[number, number, number] | null>(null);

  // Derive mode from hands
  const pinchingHands = hands.filter(h => h.isPinching);
  const mode = pinchingHands.length >= 2 ? 'orbit' : pinchingHands.length === 1 ? 'build' : 'idle';

  // Convert normalized hand coordinates to 3D space
  const handTo3D = useCallback((hand: { x: number; y: number; z: number }): [number, number, number] => {
    // Map normalized [0,1] coords to 3D space
    // Mirror X since webcam is mirrored
    const x = (1 - hand.x - 0.5) * 1.5;
    const y = (1 - hand.y - 0.3) * 1.5;
    const z = -hand.z * 2;
    return [x, y, z];
  }, []);

  // Update ghost position and handle placement
  useEffect(() => {
    if (mode === 'build' && pinchingHands.length === 1) {
      const pos3D = handTo3D(pinchingHands[0].pinchPosition);
      const snapped = getGhostPosition(...pos3D);
      setGhostPosition(snapped);
      wasPinchingRef.current = true;
    } else if (wasPinchingRef.current && mode === 'idle' && ghostPosition) {
      // Released pinch → place cube
      addVoxel(...ghostPosition);
      wasPinchingRef.current = false;
      setGhostPosition(null);
    } else {
      if (mode !== 'build') {
        wasPinchingRef.current = false;
      }
    }
  }, [mode, pinchingHands, handTo3D, getGhostPosition, addVoxel, ghostPosition]);

  // Keyboard controls
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'c' || e.key === 'C') clearAll();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [clearAll]);

  const handleVideoReady = useCallback((v: HTMLVideoElement) => setVideo(v), []);

  return (
    <div className="fixed inset-0 bg-background overflow-hidden">
      <WebcamFeed onVideoReady={handleVideoReady} />
      <VoxelScene
        hands={hands}
        voxels={voxels}
        ghostPosition={ghostPosition}
        showGhost={mode === 'build'}
        orbitMode={mode === 'orbit'}
      />
      <HUD
        isLoading={isLoading}
        error={error}
        mode={mode}
        handsDetected={hands.length}
        voxelCount={voxels.length}
      />
    </div>
  );
};

export default Index;
