import { useMemo } from 'react';
import * as THREE from 'three';
import type { VoxelData } from '@/hooks/useVoxelStore';

interface PlacedCubesProps {
  voxels: VoxelData[];
}

const PlacedCubes = ({ voxels }: PlacedCubesProps) => {
  const cubeGeo = useMemo(() => new THREE.BoxGeometry(0.075, 0.075, 0.075), []);
  const edgeGeo = useMemo(() => new THREE.EdgesGeometry(cubeGeo), [cubeGeo]);
  const cubeMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#22d3ee', emissive: '#22d3ee', emissiveIntensity: 0.15 }),
    []
  );
  const edgeMat = useMemo(() => new THREE.LineBasicMaterial({ color: '#000000' }), []);

  return (
    <group>
      {voxels.map((v) => (
        <group key={v.id} position={v.position}>
          <mesh geometry={cubeGeo} material={cubeMat} />
          <lineSegments geometry={edgeGeo} material={edgeMat} />
        </group>
      ))}
    </group>
  );
};

export default PlacedCubes;
