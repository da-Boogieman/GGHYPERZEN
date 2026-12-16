import { useState } from 'react';
import { useSecurity } from '../hooks/useSecurity';

const ACCESS_LEVELS = ['basic', 'quantum', 'zen', 'admin'];

export function SecurityPanel() {
  const { token, masterKey, error, generateToken, generateKey } = useSecurity();
  const [soulSignature, setSoulSignature] = useState('');
  const [level, setLevel] = useState('zen');
  const [busy, setBusy] = useState(false);

  const handleGenerate = async () => {
    if (!soulSignature.trim() || busy) return;
    setBusy(true);
    try {
      await generateToken(level, soulSignature.trim());
      await generateKey(soulSignature.trim());
    } catch {
      /* surfaced through hook error state */
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border border-zen-500/20 bg-zen-950/40 backdrop-blur p-6">
      <h2 className="text-sm uppercase tracking-widest text-zen-300">Security Core</h2>

      <input
        value={soulSignature}
        onChange={e => setSoulSignature(e.target.value)}
        placeholder="Soul signature…"
        className="mt-4 w-full rounded-xl border border-zen-500/30 bg-zen-950/60 px-4 py-3 text-zen-50 placeholder:text-zen-300/40 outline-none focus:border-zen-500"
      />

      <div className="mt-3 flex gap-2">
        {ACCESS_LEVELS.map(l => (
          <button
            key={l}
            onClick={() => setLevel(l)}
            className={`flex-1 rounded-lg border px-2 py-2 text-xs uppercase tracking-wider transition ${
              level === l
                ? 'border-zen-300 bg-zen-500/20 text-zen-50'
                : 'border-zen-500/20 text-zen-300/50 hover:border-zen-500/40'
            }`}
          >
            {l}
          </button>
        ))}
      </div>

      <button
        onClick={handleGenerate}
        disabled={busy || !soulSignature.trim()}
        className="mt-3 w-full rounded-xl border border-zen-500/40 px-4 py-3 text-sm uppercase tracking-widest text-zen-50 transition hover:bg-zen-500/20 disabled:opacity-40"
      >
        {busy ? 'Forging…' : 'Forge Token + Key'}
      </button>

      {error && <p className="mt-3 text-sm text-red-400">{error}</p>}

      {token && (
        <div className="mt-4 space-y-2 border-t border-zen-500/10 pt-4">
          <p className="text-xs uppercase tracking-wider text-zen-300/60">Token</p>
          <p className="truncate font-mono text-xs text-zen-300">{token}</p>
          {masterKey && (
            <>
              <p className="text-xs uppercase tracking-wider text-zen-300/60">Master key</p>
              <p className="truncate font-mono text-xs text-zen-300">{masterKey}</p>
            </>
          )}
        </div>
      )}
    </div>
  );
}
