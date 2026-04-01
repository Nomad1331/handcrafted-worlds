import { useMemo } from 'react';
import * as THREE from 'three';

interface OrbitGridProps {
  visible: boolean;
}

const OrbitGrid = ({ visible }: OrbitGridProps) => {
  const gridLines = useMemo(() => {
    const points: THREE.Vector3[] = [];
    const size = 1;
    const divisions = 20;
    const step = (size * 2) / divisions;

    for (let i = 0; i <= divisions; i++) {
      const pos = -size + i * step;
      points.push(new THREE.Vector3(pos, 0, -size));
      points.push(new THREE.Vector3(pos, 0, size));
      points.push(new THREE.Vector3(-size, 0, pos));
      points.push(new THREE.Vector3(size, 0, pos));
    }
    return new THREE.BufferGeometry().setFromPoints(points);
  }, []);

  if (!visible) return null;

  return (
    <lineSegments geometry={gridLines}>
      <lineBasicMaterial color="#2dd4bf" transparent opacity={0.25} />
    </lineSegments>
  );
};

export default OrbitGrid;
