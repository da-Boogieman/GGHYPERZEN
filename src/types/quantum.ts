export interface Complex {
  real: number;
  imaginary: number;
}

export interface QuantumState {
  superposition: number[];
  entanglement: Map<string, number>;
  coherence: number;
  waveFunction: Complex[];
}

export interface BiologicalMetrics {
  energyLevel: number;
  regenerationRate: number;
  adaptabilityIndex: number;
  quantumBioCoupling: number;
}

export interface ConsciousnessMatrix {
  coherenceLevel: number;
  awarenessDepth: number;
  quantumMemory: number[];
  processingNodes: number;
}
