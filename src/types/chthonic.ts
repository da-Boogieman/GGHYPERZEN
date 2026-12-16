export interface ChthonicSchema {
  id: string;
  dimensionNames: string[];
  means: number[];
  stds: number[];
  components: ChthonicComponent[];
  residualThreshold: number;
  sealedAt: number;
}

export interface ChthonicComponent {
  name: string;
  loadings: number[];
  eigenvalue: number;
}

export interface Projection {
  scores: number[];
}

export interface InverseVerificationResult {
  valid: boolean;
  residual: number;
  threshold: number;
  nodeVerifications: NodeVerification[];
}

export interface NodeVerification {
  node: string;
  snapshot: number[];
  reconstructed: number[];
  residual: number;
}
