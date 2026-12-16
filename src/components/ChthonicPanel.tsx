import { useChthonic } from '../hooks/useChthonic';
import { MetaBackend } from '../services/metabackend/MetaBackend';

export function ChthonicPanel() {
  const { schema, result, busy, error, seal, verify } = useChthonic();

  const nodes = MetaBackend.getInstance().listNodes();
  const maxEigenvalue = schema
    ? Math.max(...schema.components.map(c => Math.abs(c.eigenvalue)), 1e-9)
    : 1;

  return (
    <div className="rounded-2xl border border-zen-500/20 bg-zen-950/40 backdrop-blur p-6">
      <h2 className="text-sm uppercase tracking-widest text-zen-300">Chthonic PCA · Metabackend</h2>
      <p className="mt-1 text-xs text-zen-300/50">
        deep schema over {nodes.join(' · ')}
      </p>

      <div className="mt-4 flex gap-3">
        <button
          onClick={seal}
          disabled={busy}
          className="flex-1 rounded-xl bg-zen-500 px-4 py-3 text-sm uppercase tracking-widest text-zen-950 transition hover:bg-zen-300 disabled:opacity-40"
        >
          {busy ? 'Descending…' : 'Seal Schema'}
        </button>
        <button
          onClick={verify}
          disabled={busy || !schema}
          className="flex-1 rounded-xl border border-zen-500/40 px-4 py-3 text-sm uppercase tracking-widest text-zen-50 transition hover:bg-zen-500/20 disabled:opacity-40"
        >
          {busy ? 'Verifying…' : 'Inverse Verify'}
        </button>
      </div>

      {error && <p className="mt-3 text-sm text-red-400">{error}</p>}

      {schema && (
        <div className="mt-5 border-t border-zen-500/10 pt-4">
          <p className="text-xs uppercase tracking-wider text-zen-300/60">
            Schema {schema.dimensionNames.length} dims · {schema.components.length} components
          </p>
          <div className="mt-3 space-y-2">
            {schema.components.map(component => (
              <div key={component.name} className="flex items-center gap-3">
                <span className="w-24 font-mono text-xs text-zen-300">{component.name}</span>
                <div className="h-1.5 flex-1 rounded-full bg-zen-900 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-zen-700"
                    style={{ width: `${(Math.abs(component.eigenvalue) / maxEigenvalue) * 100}%` }}
                  />
                </div>
                <span className="w-16 text-right font-mono text-xs text-zen-300/60">
                  {component.eigenvalue.toFixed(4)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {result && (
        <div className="mt-5 border-t border-zen-500/10 pt-4">
          <div className="flex items-center justify-between">
            <span
              className={`rounded-full border px-3 py-1 text-xs uppercase tracking-wider ${
                result.valid
                  ? 'border-zen-300 bg-zen-500/20 text-zen-50'
                  : 'border-red-500/50 bg-red-950/30 text-red-400'
              }`}
            >
              {result.valid ? 'chthonically sound' : 'drift detected'}
            </span>
            <span className="font-mono text-xs text-zen-300/60">
              residual {result.residual.toFixed(6)} / {result.threshold}
            </span>
          </div>
          <div className="mt-3 space-y-1">
            {result.nodeVerifications.map(node => (
              <div key={node.node} className="flex items-center justify-between text-xs">
                <span className="text-zen-300/70 uppercase tracking-wider">{node.node}</span>
                <span className="font-mono text-zen-300/50">{node.residual.toFixed(6)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
