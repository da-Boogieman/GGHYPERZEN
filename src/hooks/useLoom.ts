import { useEffect, useRef, useState } from 'react';
import { DualAgentCore } from '../services/loom/DualAgentCore';
import { imageToBlueprint } from '../services/loom/blueprint';
import type { LoomSnapshot } from '../types/loom';

export function useLoom() {
  const coreRef = useRef<DualAgentCore | null>(null);
  const [snapshot, setSnapshot] = useState<LoomSnapshot | null>(null);
  const [running, setRunning] = useState(false);
  const [warp, setWarp] = useState(1);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => {
      const core = coreRef.current;
      if (core) {
        setSnapshot(core.step());
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [running]);

  const start = (numNodes = 8) => {
    coreRef.current = new DualAgentCore(numNodes);
    coreRef.current.setWarp(warp);
    setSnapshot(coreRef.current.step());
    setRunning(true);
    setError(null);
  };

  const stop = () => setRunning(false);

  const seedWithImage = async (file: File) => {
    try {
      const blueprint = await imageToBlueprint(file);
      coreRef.current = new DualAgentCore(8, blueprint);
      coreRef.current.setWarp(warp);
      setSnapshot(coreRef.current.step());
      setRunning(true);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image seeding failed');
    }
  };

  const applyWarp = (multiplier: number) => {
    setWarp(multiplier);
    coreRef.current?.setWarp(multiplier);
  };

  return { snapshot, running, warp, error, start, stop, seedWithImage, applyWarp };
}
