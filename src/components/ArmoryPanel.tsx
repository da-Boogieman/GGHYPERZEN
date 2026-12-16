import { useState } from 'react';
import { useArmory } from '../hooks/useArmory';
import { KNOWN_CAPABILITIES } from '../services/armory/PolicyGate';
import { HANDOFF_THRESHOLD } from '../services/armory/HandoffManager';

export function ArmoryPanel() {
  const {
    modules,
    capsules,
    ceilings,
    lastInvoke,
    lastHandoff,
    error,
    register,
    invoke,
    reportQuota,
    acceptCapsule
  } = useArmory();

  const [name, setName] = useState('');
  const [capability, setCapability] = useState('cap:telemetry.read');
  const [source, setSource] = useState('');
  const [quotaProvider, setQuotaProvider] = useState('modal');
  const [quotaPct, setQuotaPct] = useState('87.5');

  const handleRegister = () => {
    if (!name.trim() || !source.trim()) return;
    register(name.trim(), capability, source);
    setName('');
    setSource('');
  };

  const handleReport = () => {
    const pct = Number(quotaPct);
    if (Number.isNaN(pct)) return;
    reportQuota(quotaProvider, pct);
  };

  return (
    <div className="rounded-2xl border border-zen-500/20 bg-zen-950/40 backdrop-blur p-6">
      <h2 className="text-sm uppercase tracking-widest text-zen-300">Armory · PolicyGate · Quota</h2>
      <p className="mt-1 text-xs text-zen-300/50">
        capability-gated modules · sha256-verified blobs · {HANDOFF_THRESHOLD}% handoff
      </p>

      <div className="mt-4 grid gap-3">
        <input
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="Module name…"
          className="w-full rounded-xl border border-zen-500/30 bg-zen-950/60 px-4 py-2.5 text-sm text-zen-50 placeholder:text-zen-300/40 outline-none focus:border-zen-500"
        />
        <select
          value={capability}
          onChange={e => setCapability(e.target.value)}
          className="w-full rounded-xl border border-zen-500/30 bg-zen-950/60 px-4 py-2.5 text-sm text-zen-50 outline-none focus:border-zen-500"
        >
          {KNOWN_CAPABILITIES.map(cap => (
            <option key={cap} value={cap} className="bg-zen-950">
              {cap}
            </option>
          ))}
        </select>
        <textarea
          value={source}
          onChange={e => setSource(e.target.value)}
          placeholder="Module source…"
          rows={2}
          className="w-full rounded-xl border border-zen-500/30 bg-zen-950/60 px-4 py-2.5 text-sm font-mono text-zen-50 placeholder:text-zen-300/40 outline-none focus:border-zen-500"
        />
        <button
          onClick={handleRegister}
          disabled={!name.trim() || !source.trim()}
          className="rounded-xl bg-zen-500 px-4 py-2.5 text-sm uppercase tracking-widest text-zen-950 transition hover:bg-zen-300 disabled:opacity-40"
        >
          Register Module
        </button>
      </div>

      {error && <p className="mt-3 text-sm text-red-400">{error}</p>}

      {modules.length > 0 && (
        <div className="mt-5 border-t border-zen-500/10 pt-4">
          <p className="text-xs uppercase tracking-wider text-zen-300/60">
            {modules.length} modules · {new Set(modules.map(m => m.capability)).size} capabilities
          </p>
          <div className="mt-2 space-y-1.5">
            {modules.map(module => (
              <div key={module.id} className="flex items-center justify-between gap-2 text-xs">
                <span className="font-mono text-zen-300 truncate">{module.id}</span>
                <span className="text-zen-300/50 truncate">{module.capability}</span>
                <button
                  onClick={() => invoke(module.capability)}
                  className="shrink-0 rounded-lg border border-zen-500/30 px-2 py-1 text-zen-50 transition hover:bg-zen-500/20"
                >
                  run
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {lastInvoke && (
        <p className="mt-3 font-mono text-xs text-zen-300/70 break-all">
          {lastInvoke.status === 'OK'
            ? lastInvoke.output
            : `${lastInvoke.status}: ${lastInvoke.reason ?? 'denied'}`}
        </p>
      )}

      <div className="mt-5 border-t border-zen-500/10 pt-4">
        <p className="text-xs uppercase tracking-wider text-zen-300/60">Quota registry</p>
        <div className="mt-2 flex gap-2">
          <select
            value={quotaProvider}
            onChange={e => setQuotaProvider(e.target.value)}
            className="flex-1 rounded-lg border border-zen-500/30 bg-zen-950/60 px-3 py-2 text-xs text-zen-50 outline-none focus:border-zen-500"
          >
            {ceilings.map(ceiling => (
              <option key={ceiling.provider} value={ceiling.provider} className="bg-zen-950">
                {ceiling.provider} (v{ceiling.version})
              </option>
            ))}
          </select>
          <input
            value={quotaPct}
            onChange={e => setQuotaPct(e.target.value)}
            className="w-20 rounded-lg border border-zen-500/30 bg-zen-950/60 px-3 py-2 text-xs font-mono text-zen-50 outline-none focus:border-zen-500"
          />
          <button
            onClick={handleReport}
            className="rounded-lg border border-zen-500/40 px-3 py-2 text-xs uppercase tracking-wider text-zen-50 transition hover:bg-zen-500/20"
          >
            report
          </button>
        </div>
        {lastHandoff && (
          <p className="mt-2 font-mono text-xs text-zen-300/70">
            {lastHandoff.triggered
              ? lastHandoff.deduplicated
                ? `dedup · open capsule ${lastHandoff.capsule?.id}`
                : `handoff capsule ${lastHandoff.capsule?.id} sealed`
              : lastHandoff.reason}
          </p>
        )}
      </div>

      {capsules.length > 0 && (
        <div className="mt-5 border-t border-zen-500/10 pt-4">
          <p className="text-xs uppercase tracking-wider text-zen-300/60">Handoff capsules</p>
          <div className="mt-2 space-y-1.5">
            {capsules.map(capsule => (
              <div key={capsule.id} className="flex items-center justify-between gap-2 text-xs">
                <span className="font-mono text-zen-300 truncate">{capsule.id}</span>
                <span className="text-zen-300/50">
                  {capsule.fromPool} · {capsule.utilizationPct}%
                </span>
                {capsule.accepted ? (
                  <span className="shrink-0 rounded-full border border-zen-300 px-2 py-0.5 text-zen-50">
                    accepted
                  </span>
                ) : (
                  <button
                    onClick={() => acceptCapsule(capsule)}
                    className="shrink-0 rounded-lg border border-zen-500/30 px-2 py-1 text-zen-50 transition hover:bg-zen-500/20"
                  >
                    accept
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
