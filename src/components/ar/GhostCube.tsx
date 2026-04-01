import { useRef } from 'react';
import * as THREE from 'three';
import type { ThreeElements } from '@react-three/fiber';
interface GhostCubeProps {
  position: [number, number, number];
  visible: boolean;
}

const GhostCube = ({ position, visible }: GhostCubeProps) => {
  const meshRef = useRef<THREE.Mesh>(null);

  if (!visible) return null;

  return (
    <mesh ref={meshRef} position={position}>
      <boxGeometry args={[0.075, 0.075, 0.075]} />
      <meshStandardMaterial
        color="#b8e040"
        transparent
        opacity={0.5}
        emissive="#b8e040"
        emissiveIntensity={0.3}
      />
    </mesh>
  );
};

export default GhostCube;
