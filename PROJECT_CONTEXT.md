# Voxel AR Builder

## Overview
An augmented reality voxel builder that uses the webcam as a background and MediaPipe hand tracking to let users build 3D structures by pinching in the air.

## Architecture
- **Webcam Layer**: Full-screen `<video>` element as background
- **Three.js Overlay**: `@react-three/fiber` Canvas with transparent background, renders placed cubes and ghost preview
- **Hand Tracking**: `@mediapipe/tasks-vision` HandLandmarker detects both hands, tracks thumb+index fingertips, detects pinch gestures
- **HUD Layer**: HTML overlay for status indicators, controls help

## Interaction Model
- **One hand pinching** → Build mode. Ghost cube follows hand position. Release pinch → place cube.
- **Both hands pinching** → Orbit/rotate mode. Perspective grid overlay appears. Drag to rotate camera.
- **Keyboard C** → Clear all cubes
- **Keyboard R** → Reset camera

## Voxel Grid
- Grid spacing: 0.08 units
- Cubes snap to nearest grid point on placement

## Visual Design
- Ghost cube: semi-transparent green/yellow
- Placed cubes: solid cyan with black wireframe edges
- Orbit mode: perspective wireframe grid overlay with vignette
- Dark, AR-style aesthetic with glowing accents

## Tech Stack
- React 18 + TypeScript + Vite
- @react-three/fiber ^8.18 + @react-three/drei ^9.122
- three ^0.170
- @mediapipe/tasks-vision ^0.10
- Tailwind CSS v3

## File Structure
- `src/components/ar/` — AR-specific components
  - `WebcamFeed.tsx` — webcam video element
  - `HandTracker.tsx` — MediaPipe hand tracking hook/logic
  - `VoxelScene.tsx` — R3F Canvas with voxel rendering
  - `GhostCube.tsx` — semi-transparent preview cube
  - `PlacedCubes.tsx` — rendered placed cubes
  - `OrbitGrid.tsx` — perspective grid for orbit mode
  - `HUD.tsx` — status overlay
- `src/hooks/useHandTracking.ts` — hand tracking custom hook
- `src/hooks/useVoxelStore.ts` — voxel state management
- `src/pages/Index.tsx` — main AR builder page
