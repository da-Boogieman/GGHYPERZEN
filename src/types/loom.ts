export interface HexagramReading {
  bits: number;
  kingWen: number;
  name: string;
  judgment: string;
}

export interface AgentSnapshot {
  role: 'yang' | 'yin';
  states: number[];
  entropy: number;
  hexagram: HexagramReading;
}

export interface CentroidState {
  dims: number[];
  barycenterDrift: number;
}

export interface LoomSnapshot {
  tick: number;
  alpha: AgentSnapshot;
  beta: AgentSnapshot;
  centroid: CentroidState;
  resonance: number;
}
