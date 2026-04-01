import { useRef, useEffect, useMemo, useCallback, useState } from 'react';
import { Canvas, useThree, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import GhostCube from './GhostCube';
import PlacedCubes from './PlacedCubes';
import OrbitGrid from './OrbitGrid';
import type { HandData } from '@/hooks/useHandTracking';
import type { VoxelData } from '@/hooks/useVoxelStore';

interface VoxelSceneProps {
  hands: HandData[];
  voxels: VoxelData[];
  ghostPosition: [number, number, number] | null;
  showGhost: boolean;
  orbitMode: boolean;
}

function SceneLighting() {
  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 5, 5]} intensity={0.8} />
      <pointLight position={[0, 2, 0]} intensity={0.4} color="#22d3ee" />
    </>
  );
}

function CameraController({ orbitMode, hands }: { orbitMode: boolean; hands: HandData[] }) {
  const controlsRef = useRef<any>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'r' || e.key === 'R') {
        if (controlsRef.current) {
          controlsRef.current.reset();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <OrbitControls
      ref={controlsRef}
      enabled={orbitMode}
      enableDamping
      dampingFactor={0.1}
      rotateSpeed={0.5}
    />
  );
}

const VoxelScene = ({ hands, voxels, ghostPosition, showGhost, orbitMode }: VoxelSceneProps) => {
  return (
    <div className="fixed inset-0" style={{ zIndex: 10 }}>
      <Canvas
        gl={{ alpha: true, antialias: true }}
        camera={{ position: [0.5, 0.5, 1], fov: 60, near: 0.01, far: 100 }}
        style={{ background: 'transparent' }}
      >
        <SceneLighting />
        <CameraController orbitMode={orbitMode} hands={hands} />
        <GhostCube position={ghostPosition || [0, 0, 0]} visible={showGhost && !!ghostPosition} />
        <PlacedCubes voxels={voxels} />
        <OrbitGrid visible={orbitMode} />
      </Canvas>
    </div>
  );
};

export default VoxelScene;
