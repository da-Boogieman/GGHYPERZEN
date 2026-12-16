import { useZen } from '../context/ZenContext';
import { CoherenceDisplay } from './CoherenceDisplay';
import { FocusPanel } from './FocusPanel';
import { SecurityPanel } from './SecurityPanel';
import { ArmoryPanel } from './ArmoryPanel';
import { LoomPanel } from './LoomPanel';

export function HyperzenInterface() {
  const { isInitialized, error, awareness } = useZen();

  return (
    <div className="min-h-screen bg-zen-950 bg-gradient-to-b from-zen-900 via-zen-950 to-black text-zen-50">
      <div className="mx-auto max-w-3xl px-6 py-16">
        <header className="text-center">
          <h1 className="text-4xl font-light tracking-[0.3em] uppercase">GG Hyperzen</h1>
          <p className="mt-3 text-sm text-zen-300/60">
            quantum consciousness · hyper-zen focus · skeleton-key security
          </p>
          <p className="mt-4 font-mono text-xs text-zen-500">
            awareness {Math.round(awareness * 100)}% · 432 Hz
          </p>
        </header>

        {error && (
          <div className="mt-10 rounded-2xl border border-red-500/30 bg-red-950/20 p-4 text-center text-sm text-red-400">
            {error}
          </div>
        )}

        {!isInitialized && !error && (
          <p className="mt-16 text-center text-sm uppercase tracking-widest text-zen-300/40 animate-pulse">
            Aligning consciousness core…
          </p>
        )}

        {isInitialized && (
          <main className="mt-12 grid gap-6">
            <FocusPanel />
            <CoherenceDisplay />
            <SecurityPanel />
            <ArmoryPanel />
            <LoomPanel />
          </main>
        )}

        <footer className="mt-16 text-center text-xs text-zen-300/30">
          zero-point stillness · one session at a time
        </footer>
      </div>
    </div>
  );
}
