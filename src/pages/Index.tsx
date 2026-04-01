import { useState, useCallback, useEffect, useRef } from 'react';
import WebcamFeed from '@/components/ar/WebcamFeed';
import VoxelScene from '@/components/ar/VoxelScene';
import HUD from '@/components/ar/HUD';
import { useHandTracking } from '@/hooks/useHandTracking';
import { useVoxelStore } from '@/hooks/useVoxelStore';

const GRID_SIZE = 0.08;

function snapToGrid(value: number): number {
  return Math.round(value / GRID_SIZE) * GRID_SIZE;
}

function lerp3(a: [number, number, number], b: [number, number, number], steps: number): [number, number, number][] {
  if (steps <= 1) return [a];
  const result: [number, number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    result.push([
      snapToGrid(a[0] + (b[0] - a[0]) * t),
      snapToGrid(a[1] + (b[1] - a[1]) * t),
      snapToGrid(a[2] + (b[2] - a[2]) * t),
    ]);
  }
  // Deduplicate by snapped position
  const seen = new Set<string>();
  return result.filter(p => {
    const key = `${p[0].toFixed(4)},${p[1].toFixed(4)},${p[2].toFixed(4)}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

const Index = () => {
  const [video, setVideo] = useState<HTMLVideoElement | null>(null);
  const { hands, isLoading, error } = useHandTracking(video);
  const { voxels, addVoxel, clearAll } = useVoxelStore();

  const buildStartRef = useRef<[number, number, number] | null>(null);
  const [ghostPositions, setGhostPositions] = useState<[number, number, number][]>([]);

  // Orbit tracking
  const prevOrbitPosRef = useRef<{ x: number; y: number } | null>(null);
  const [orbitDelta, setOrbitDelta] = useState<{ dx: number; dy: number } | null>(null);

  // Derive mode from hands
  const pinchingHands = hands.filter(h => h.isPinching);
  const mode = pinchingHands.length >= 2 ? 'orbit' : pinchingHands.length === 1 ? 'build' : 'idle';

  // Convert normalized hand coordinates to 3D space
  const handTo3D = useCallback((hand: { x: number; y: number; z: number }): [number, number, number] => {
    const x = (1 - hand.x - 0.5) * 1.5;
    const y = (1 - hand.y - 0.3) * 1.5;
    const z = -hand.z * 2;
    return [x, y, z];
  }, []);

  // Handle build mode: drag line of ghost cubes
  useEffect(() => {
    if (mode === 'build' && pinchingHands.length === 1) {
      const pos3D = handTo3D(pinchingHands[0].pinchPosition);
      const snapped: [number, number, number] = [snapToGrid(pos3D[0]), snapToGrid(pos3D[1]), snapToGrid(pos3D[2])];

      if (!buildStartRef.current) {
        buildStartRef.current = snapped;
        setGhostPositions([snapped]);
      } else {
        // Build a line from start to current
        const dx = Math.abs(snapped[0] - buildStartRef.current[0]);
        const dy = Math.abs(snapped[1] - buildStartRef.current[1]);
        const dz = Math.abs(snapped[2] - buildStartRef.current[2]);
        const maxDist = Math.max(dx, dy, dz);
        const steps = Math.max(1, Math.round(maxDist / GRID_SIZE));
        const line = lerp3(buildStartRef.current, snapped, steps);
        setGhostPositions(line);
      }
    } else if (mode === 'idle' && buildStartRef.current) {
      // Released pinch → place all ghost cubes
      ghostPositions.forEach(pos => addVoxel(...pos));
      buildStartRef.current = null;
      setGhostPositions([]);
    } else if (mode !== 'build') {
      buildStartRef.current = null;
      setGhostPositions([]);
    }
  }, [mode, pinchingHands, handTo3D, addVoxel, ghostPositions]);

  // Handle orbit mode: track hand delta for camera rotation
  useEffect(() => {
    if (mode === 'orbit' && pinchingHands.length >= 2) {
      // Use average of both hands
      const avgX = (pinchingHands[0].pinchPosition.x + pinchingHands[1].pinchPosition.x) / 2;
      const avgY = (pinchingHands[0].pinchPosition.y + pinchingHands[1].pinchPosition.y) / 2;

      if (prevOrbitPosRef.current) {
        const dx = avgX - prevOrbitPosRef.current.x;
        const dy = avgY - prevOrbitPosRef.current.y;
        setOrbitDelta({ dx, dy });
      }
      prevOrbitPosRef.current = { x: avgX, y: avgY };
    } else {
      prevOrbitPosRef.current = null;
      setOrbitDelta(null);
    }
  }, [mode, pinchingHands]);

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
        ghostPositions={ghostPositions}
        showGhost={mode === 'build'}
        orbitMode={mode === 'orbit'}
        orbitDelta={orbitDelta}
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
