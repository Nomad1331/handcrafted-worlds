import { useRef, useEffect } from 'react';
import { Canvas, useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import GhostCube from './GhostCube';
import PlacedCubes from './PlacedCubes';
import OrbitGrid from './OrbitGrid';
import type { HandData } from '@/hooks/useHandTracking';
import type { VoxelData } from '@/hooks/useVoxelStore';

interface VoxelSceneProps {
  hands: HandData[];
  voxels: VoxelData[];
  ghostPositions: [number, number, number][];
  showGhost: boolean;
  orbitMode: boolean;
  orbitDelta: { dx: number; dy: number } | null;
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

function HandDrivenCamera({ orbitMode, orbitDelta }: { orbitMode: boolean; orbitDelta: { dx: number; dy: number } | null }) {
  const { camera } = useThree();
  const spherical = useRef(new THREE.Spherical(1.2, Math.PI / 3, 0));
  const target = useRef(new THREE.Vector3(0.3, 0.2, 0));

  // Reset camera on R key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'r' || e.key === 'R') {
        spherical.current.set(1.2, Math.PI / 3, 0);
        const pos = new THREE.Vector3().setFromSpherical(spherical.current).add(target.current);
        camera.position.copy(pos);
        camera.lookAt(target.current);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [camera]);

  useFrame(() => {
    if (orbitMode && orbitDelta) {
      // Rotate based on hand movement delta
      spherical.current.theta -= orbitDelta.dx * 3;
      spherical.current.phi -= orbitDelta.dy * 3;
      // Clamp phi
      spherical.current.phi = Math.max(0.1, Math.min(Math.PI - 0.1, spherical.current.phi));
    }

    const pos = new THREE.Vector3().setFromSpherical(spherical.current).add(target.current);
    camera.position.lerp(pos, 0.15);
    camera.lookAt(target.current);
  });

  return null;
}

const VoxelScene = ({ hands, voxels, ghostPositions, showGhost, orbitMode, orbitDelta }: VoxelSceneProps) => {
  return (
    <div className="fixed inset-0" style={{ zIndex: 10 }}>
      <Canvas
        gl={{ alpha: true, antialias: true }}
        camera={{ position: [0.5, 0.5, 1], fov: 60, near: 0.01, far: 100 }}
        style={{ background: 'transparent' }}
      >
        <SceneLighting />
        <HandDrivenCamera orbitMode={orbitMode} orbitDelta={orbitDelta} />
        {ghostPositions.map((pos, i) => (
          <GhostCube key={`ghost-${i}`} position={pos} visible={showGhost} />
        ))}
        <PlacedCubes voxels={voxels} />
        <OrbitGrid visible={orbitMode} />
      </Canvas>
    </div>
  );
};

export default VoxelScene;
