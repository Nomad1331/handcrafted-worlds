import { useState, useCallback } from 'react';

const GRID_SIZE = 0.08;

export interface VoxelData {
  id: string;
  position: [number, number, number];
}

function snapToGrid(value: number): number {
  return Math.round(value / GRID_SIZE) * GRID_SIZE;
}

export function positionToKey(pos: [number, number, number]): string {
  return `${pos[0].toFixed(4)},${pos[1].toFixed(4)},${pos[2].toFixed(4)}`;
}

export function useVoxelStore() {
  const [voxels, setVoxels] = useState<VoxelData[]>([]);

  const addVoxel = useCallback((x: number, y: number, z: number) => {
    const snapped: [number, number, number] = [snapToGrid(x), snapToGrid(y), snapToGrid(z)];
    const key = positionToKey(snapped);
    setVoxels(prev => {
      if (prev.some(v => v.id === key)) return prev;
      return [...prev, { id: key, position: snapped }];
    });
  }, []);

  const clearAll = useCallback(() => setVoxels([]), []);

  const getGhostPosition = useCallback((x: number, y: number, z: number): [number, number, number] => {
    return [snapToGrid(x), snapToGrid(y), snapToGrid(z)];
  }, []);

  return { voxels, addVoxel, clearAll, getGhostPosition };
}
