import { useQuantumSystem } from '../hooks/useQuantumSystem';

export function CoherenceDisplay() {
  const { coherence, error } = useQuantumSystem();

  const pct = coherence === null ? 0 : Math.round(coherence * 100);

  return (
    <div className="rounded-2xl border border-zen-500/20 bg-zen-950/40 backdrop-blur p-6">
      <h2 className="text-sm uppercase tracking-widest text-zen-300">Field Coherence</h2>

      {error ? (
        <p className="mt-3 text-sm text-red-400">{error}</p>
      ) : (
        <>
          <p className="mt-3 font-mono text-5xl text-zen-50">
            {coherence === null ? '···' : `${pct}%`}
          </p>
          <div className="mt-4 h-2 rounded-full bg-zen-900 overflow-hidden">
            <div
              className="h-full rounded-full bg-zen-500 transition-all duration-700"
              style={{ width: `${pct}%` }}
            />
          </div>
          <p className="mt-3 text-xs text-zen-300/60">
            Measured every 3s across 32 processing nodes
          </p>
        </>
      )}
    </div>
  );
}
