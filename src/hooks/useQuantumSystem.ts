import { useEffect, useState } from 'react';
import { QuantumSystem } from '../services/quantum/QuantumSystem';

export function useQuantumSystem() {
  const [coherence, setCoherence] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const system = new QuantumSystem(
      32,
      {
        energyLevel: 100,
        regenerationRate: 1,
        adaptabilityIndex: 100,
        quantumBioCoupling: 1
      },
      {
        coherenceLevel: 1,
        awarenessDepth: 1,
        quantumMemory: [],
        processingNodes: 32
      }
    );

    const measure = async () => {
      try {
        const state = await system.processQuantumState([{ real: 1, imaginary: 0 }]);
        setCoherence(state.coherence);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Quantum measurement failed');
      }
    };

    measure();
    const interval = setInterval(measure, 3000);

    return () => clearInterval(interval);
  }, []);

  return { coherence, error };
}
