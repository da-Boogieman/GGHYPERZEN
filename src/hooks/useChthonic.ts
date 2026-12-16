import { useState } from 'react';
import { MetaBackend } from '../services/metabackend/MetaBackend';
import { ChthonicPCA } from '../services/chthonic/ChthonicPCA';
import type { ChthonicSchema, InverseVerificationResult } from '../types/chthonic';

export function useChthonic() {
  const [schema, setSchema] = useState<ChthonicSchema | null>(() =>
    ChthonicPCA.getInstance().getSchema()
  );
  const [result, setResult] = useState<InverseVerificationResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const seal = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const sealed = await MetaBackend.getInstance().sealSchema();
      setSchema(sealed);
      setResult(null);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sealing failed');
    } finally {
      setBusy(false);
    }
  };

  const verify = async () => {
    if (busy) return;
    if (!ChthonicPCA.getInstance().getSchema()) {
      setError('Seal a schema before running inverse verification');
      return;
    }
    setBusy(true);
    try {
      const verification = await MetaBackend.getInstance().inverseVerify();
      setResult(verification);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Inverse verification failed');
    } finally {
      setBusy(false);
    }
  };

  return { schema, result, busy, error, seal, verify };
}
