# Changelog

## [0.2.0] - 2026-04-01
### Fixede
- Camera orbit now driven by hand tracking (both hands pinching rotates camera via spherical coordinates)
- Replaced mouse-based OrbitControls with programmatic HandDrivenCamera
### Changed
- Drag-build: pinch to start, drag to extend a line of ghost cubes, release to place all at once
- HUD labels updated to match reference: READY / EDITING / ORBITING with block count
- HUD styled with background panel matching reference screenshots

## [0.1.0] - 2026-04-01
### Added
- Initial project setup with design system
- PROJECT_CONTEXT.md documentation
- Webcam feed background layer
- MediaPipe hand tracking integration (thumb+index pinch detection)
- Three.js voxel scene overlay with transparent background
- Ghost cube (semi-transparent green/yellow) following pinch hand
- Placed cubes (solid cyan with black edges) on pinch release
- Orbit/rotate mode when both hands pinch (perspective grid overlay + vignette)
- Keyboard shortcuts: C (clear cubes), R (reset camera)
- HUD overlay with status indicators
- Voxel grid snapping (0.08 unit spacing)
- Dark AR-style design system with glowing accents
