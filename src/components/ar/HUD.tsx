interface HUDProps {
  isLoading: boolean;
  error: string | null;
  mode: 'idle' | 'build' | 'orbit';
  handsDetected: number;
  voxelCount: number;
}

const HUD = ({ isLoading, error, mode, handsDetected, voxelCount }: HUDProps) => {
  const modeLabel = mode === 'build' ? '🟢 BUILD MODE' : mode === 'orbit' ? '🔵 ORBIT MODE' : '⚪ IDLE';
  const modeColor = mode === 'build' ? 'text-accent' : mode === 'orbit' ? 'text-primary' : 'text-muted-foreground';

  return (
    <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 30 }}>
      {/* Top left status */}
      <div className="absolute top-4 left-4 space-y-1">
        <div className={`text-sm font-mono font-bold ${modeColor}`}>{modeLabel}</div>
        <div className="text-xs font-mono text-muted-foreground">
          Hands: {handsDetected} | Cubes: {voxelCount}
        </div>
        {isLoading && (
          <div className="text-xs font-mono text-accent animate-pulse">Loading hand tracking...</div>
        )}
        {error && <div className="text-xs font-mono text-destructive">{error}</div>}
      </div>

      {/* Bottom center controls */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-4">
        <div className="px-3 py-1.5 rounded-md bg-secondary/80 backdrop-blur-sm">
          <span className="text-xs font-mono text-muted-foreground">
            <kbd className="text-foreground font-bold">C</kbd> Clear
          </span>
        </div>
        <div className="px-3 py-1.5 rounded-md bg-secondary/80 backdrop-blur-sm">
          <span className="text-xs font-mono text-muted-foreground">
            <kbd className="text-foreground font-bold">R</kbd> Reset Camera
          </span>
        </div>
      </div>

      {/* Vignette overlay for orbit mode */}
      {mode === 'orbit' && (
        <div
          className="absolute inset-0 pointer-events-none transition-opacity duration-300"
          style={{
            background: 'radial-gradient(ellipse at center, transparent 40%, hsl(var(--vignette) / 0.6) 100%)',
          }}
        />
      )}
    </div>
  );
};

export default HUD;
