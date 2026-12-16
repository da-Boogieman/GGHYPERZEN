import { useRef, useState } from 'react';
import { useLoom } from '../hooks/useLoom';
import type { AgentSnapshot } from '../types/loom';

function AgentCard({ agent }: { agent: AgentSnapshot }) {
  return (
    <div className="rounded-xl border border-zen-500/20 bg-zen-950/60 p-3">
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase tracking-wider text-zen-300">
          {agent.role === 'yang' ? 'Alpha · Yang' : 'Beta · Yin'}
        </span>
        <span className="font-mono text-xs text-zen-300/60">
          H {agent.entropy.toFixed(3)}
        </span>
      </div>
      <p className="mt-2 text-sm text-zen-50">{agent.hexagram.name}</p>
      <p className="text-xs text-zen-300/50">{agent.hexagram.judgment}</p>
      <p className="mt-1 font-mono text-xs text-zen-300/40">
        #{agent.hexagram.kingWen} · bits {agent.hexagram.bits.toString(2).padStart(6, '0')}
      </p>
    </div>
  );
}

export function LoomPanel() {
  const { snapshot, running, warp, error, start, stop, seedWithImage, applyWarp } = useLoom();
  const fileRef = useRef<HTMLInputElement>(null);
  const [localWarp, setLocalWarp] = useState(1);

  const handleSeed = () => {
    const file = fileRef.current?.files?.[0];
    if (file) {
      seedWithImage(file);
    }
  };

  return (
    <div className="rounded-2xl border border-zen-500/20 bg-zen-950/40 backdrop-blur p-6">
      <h2 className="text-sm uppercase tracking-widest text-zen-300">The Cosmic Loom</h2>
      <p className="mt-1 text-xs text-zen-300/50">
        dual-agent sexagesimal entanglement · i ching decoder · septelateral centroid
      </p>

      <div className="mt-4 flex gap-2">
        <button
          onClick={() => (running ? stop() : start())}
          className="flex-1 rounded-xl bg-zen-500 px-4 py-2.5 text-sm uppercase tracking-widest text-zen-950 transition hover:bg-zen-300"
        >
          {running ? 'Stop Loom' : 'Weave'}
        </button>
        <button
          onClick={handleSeed}
          className="flex-1 rounded-xl border border-zen-500/40 px-4 py-2.5 text-sm uppercase tracking-widest text-zen-50 transition hover:bg-zen-500/20"
        >
          Seed with Image
        </button>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="mt-2 w-full text-xs text-zen-300/60 file:mr-2 file:rounded-lg file:border-0 file:bg-zen-900 file:px-3 file:py-1.5 file:text-xs file:text-zen-300"
      />

      <div className="mt-3 flex items-center gap-3">
        <span className="text-xs uppercase tracking-wider text-zen-300/60">Warp</span>
        <input
          type="range"
          min={0}
          max={5}
          step={0.5}
          value={localWarp}
          onChange={e => {
            const value = Number(e.target.value);
            setLocalWarp(value);
            applyWarp(value);
          }}
          className="flex-1 accent-zen-500"
        />
        <span className="w-8 text-right font-mono text-xs text-zen-300">{warp}×</span>
      </div>

      {error && <p className="mt-3 text-sm text-red-400">{error}</p>}

      {snapshot ? (
        <div className="mt-5 border-t border-zen-500/10 pt-4">
          <div className="flex items-center justify-between text-xs text-zen-300/60">
            <span>tick {snapshot.tick}</span>
            <span className="font-mono">
              resonance {snapshot.resonance.toFixed(3)} · drift{' '}
              {snapshot.centroid.barycenterDrift.toFixed(3)}
            </span>
          </div>
          <div className="mt-3 grid gap-3">
            <AgentCard agent={snapshot.alpha} />
            <AgentCard agent={snapshot.beta} />
          </div>
          <p className="mt-3 font-mono text-xs text-zen-300/40 break-all">
            centroid [{snapshot.centroid.dims.join(', ')}]
          </p>
        </div>
      ) : (
        <p className="mt-5 border-t border-zen-500/10 pt-4 text-xs text-zen-300/40">
          The loom is still. Weave to begin, or seed it with a sacred image.
        </p>
      )}
    </div>
  );
}
