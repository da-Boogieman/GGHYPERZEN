import { useState } from 'react';
import { useFocusSession } from '../hooks/useFocusSession';
import { useZen } from '../context/ZenContext';

const DEPTH_STYLES: Record<string, string> = {
  surface: 'text-zen-300 border-zen-500/30',
  flow: 'text-zen-500 border-zen-500/50',
  hyperzen: 'text-zen-50 bg-zen-500/20 border-zen-300'
};

export function FocusPanel() {
  const { state, error, begin, end } = useFocusSession();
  const { awareness } = useZen();
  const [intention, setIntention] = useState('');
  const [busy, setBusy] = useState(false);

  const handleBegin = async () => {
    if (!intention.trim() || busy) return;
    setBusy(true);
    try {
      await begin(intention.trim());
      setIntention('');
    } finally {
      setBusy(false);
    }
  };

  const handleEnd = async () => {
    if (busy) return;
    setBusy(true);
    try {
      await end();
    } finally {
      setBusy(false);
    }
  };

  const last = state.completed[state.completed.length - 1];

  return (
    <div className="rounded-2xl border border-zen-500/20 bg-zen-950/40 backdrop-blur p-6">
      <h2 className="text-sm uppercase tracking-widest text-zen-300">Focus Session</h2>

      {state.active ? (
        <div className="mt-4">
          <span
            className={`inline-block rounded-full border px-3 py-1 text-xs uppercase tracking-wider ${
              DEPTH_STYLES[state.active.depth]
            }`}
          >
            {state.active.depth}
          </span>
          <p className="mt-3 text-lg text-zen-50">{state.active.intention}</p>
          <p className="mt-1 text-sm text-zen-300/60">
            Coherence {Math.round(state.active.coherence * 100)}% · awareness{' '}
            {Math.round(awareness * 100)}%
          </p>
          <button
            onClick={handleEnd}
            disabled={busy}
            className="mt-4 w-full rounded-xl border border-zen-500/40 px-4 py-3 text-sm uppercase tracking-widest text-zen-50 transition hover:bg-zen-500/20 disabled:opacity-50"
          >
            {busy ? 'Closing…' : 'End Session'}
          </button>
        </div>
      ) : (
        <div className="mt-4">
          <input
            value={intention}
            onChange={e => setIntention(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleBegin()}
            placeholder="Set your intention…"
            className="w-full rounded-xl border border-zen-500/30 bg-zen-950/60 px-4 py-3 text-zen-50 placeholder:text-zen-300/40 outline-none focus:border-zen-500"
          />
          <button
            onClick={handleBegin}
            disabled={busy || !intention.trim()}
            className="mt-3 w-full rounded-xl bg-zen-500 px-4 py-3 text-sm uppercase tracking-widest text-zen-950 transition hover:bg-zen-300 disabled:opacity-40"
          >
            {busy ? 'Aligning…' : 'Begin'}
          </button>
        </div>
      )}

      {error && <p className="mt-3 text-sm text-red-400">{error}</p>}

      <div className="mt-6 flex items-center justify-between border-t border-zen-500/10 pt-4 text-xs text-zen-300/60">
        <span>{state.totalMinutes} min total</span>
        <span>streak {state.streak}</span>
      </div>

      {last && (
        <p className="mt-2 text-xs text-zen-300/40 truncate">
          last: {last.intention} · {last.depth}
        </p>
      )}
    </div>
  );
}
