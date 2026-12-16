import {
  ChthonicSchema,
  ChthonicComponent,
  Projection,
  InverseVerificationResult,
  NodeVerification
} from '../../types/chthonic';

export class ChthonicPCA {
  private static instance: ChthonicPCA;
  private schema: ChthonicSchema | null = null;

  private constructor() {}

  static getInstance(): ChthonicPCA {
    if (!ChthonicPCA.instance) {
      ChthonicPCA.instance = new ChthonicPCA();
    }
    return ChthonicPCA.instance;
  }

  getSchema(): ChthonicSchema | null {
    return this.schema;
  }

  seal(
    rows: number[][],
    dimensionNames: string[],
    componentCount = 4,
    residualThreshold = 1.0
  ): ChthonicSchema {
    const dims = dimensionNames.length;
    if (rows.length === 0 || rows.some(row => row.length !== dims)) {
      throw new Error('Snapshot rows do not match the schema dimensions');
    }

    const means = this.meansOf(rows, dims);
    const stds = this.stdsOf(rows, dims, means);
    const standardized = rows.map(row => this.standardize(row, means, stds));
    const covariance = this.covariance(standardized, dims);
    const components = this.extractComponents(covariance, dims, componentCount);

    this.schema = {
      id: crypto.randomUUID(),
      dimensionNames,
      means,
      stds,
      components,
      residualThreshold,
      sealedAt: Date.now()
    };

    return this.schema;
  }

  project(raw: number[]): Projection {
    const schema = this.requireSchema();
    if (raw.length !== schema.dimensionNames.length) {
      throw new Error('Vector length does not match the sealed schema');
    }

    const z = this.standardize(raw, schema.means, schema.stds);
    const scores = schema.components.map(component =>
      component.loadings.reduce((sum, loading, i) => sum + loading * z[i], 0)
    );

    return { scores };
  }

  reconstruct(scores: number[]): number[] {
    const schema = this.requireSchema();
    if (scores.length !== schema.components.length) {
      throw new Error('Score vector does not match the sealed components');
    }

    const dims = schema.dimensionNames.length;
    const z = new Array<number>(dims).fill(0);
    schema.components.forEach((component, j) => {
      component.loadings.forEach((loading, i) => {
        z[i] += scores[j] * loading;
      });
    });

    return z.map((value, i) => value * schema.stds[i] + schema.means[i]);
  }

  verifyInverse(raw: number[], nodeSlices: { node: string; start: number; length: number }[]): InverseVerificationResult {
    const schema = this.requireSchema();
    const { scores } = this.project(raw);
    const reconstructed = this.reconstruct(scores);
    const residual = this.rmse(raw, reconstructed);

    const nodeVerifications: NodeVerification[] = nodeSlices.map(slice => ({
      node: slice.node,
      snapshot: raw.slice(slice.start, slice.start + slice.length),
      reconstructed: reconstructed.slice(slice.start, slice.start + slice.length),
      residual: this.rmse(
        raw.slice(slice.start, slice.start + slice.length),
        reconstructed.slice(slice.start, slice.start + slice.length)
      )
    }));

    return {
      valid: residual <= schema.residualThreshold,
      residual,
      threshold: schema.residualThreshold,
      nodeVerifications
    };
  }

  private requireSchema(): ChthonicSchema {
    if (!this.schema) {
      throw new Error('No chthonic schema sealed');
    }
    return this.schema;
  }

  private standardize(row: number[], means: number[], stds: number[]): number[] {
    return row.map((value, i) => (value - means[i]) / stds[i]);
  }

  private meansOf(rows: number[][], dims: number): number[] {
    return Array.from({ length: dims }, (_, i) =>
      rows.reduce((sum, row) => sum + row[i], 0) / rows.length
    );
  }

  private stdsOf(rows: number[][], dims: number, means: number[]): number[] {
    return Array.from({ length: dims }, (_, i) => {
      const variance =
        rows.reduce((sum, row) => sum + Math.pow(row[i] - means[i], 2), 0) / rows.length;
      return Math.max(Math.sqrt(variance), 1e-9);
    });
  }

  private covariance(rows: number[][], dims: number): number[][] {
    const covariance: number[][] = Array.from({ length: dims }, () => new Array<number>(dims).fill(0));
    const n = rows.length;

    for (let i = 0; i < dims; i++) {
      for (let j = i; j < dims; j++) {
        const entry =
          rows.reduce((sum, row) => sum + row[i] * row[j], 0) / Math.max(1, n - 1);
        covariance[i][j] = entry;
        covariance[j][i] = entry;
      }
    }

    return covariance;
  }

  private extractComponents(covariance: number[][], dims: number, count: number): ChthonicComponent[] {
    const working = covariance.map(row => [...row]);
    const components: ChthonicComponent[] = [];

    for (let k = 0; k < Math.min(count, dims); k++) {
      let vector = new Array<number>(dims).fill(1 / Math.sqrt(dims));

      for (let iteration = 0; iteration < 64; iteration++) {
        const next = new Array<number>(dims).fill(0);
        for (let i = 0; i < dims; i++) {
          for (let j = 0; j < dims; j++) {
            next[i] += working[i][j] * vector[j];
          }
        }
        const norm = Math.sqrt(next.reduce((sum, v) => sum + v * v, 0));
        if (norm === 0) break;
        vector = next.map(v => v / norm);
      }

      const eigenvalue = vector.reduce(
        (sum, v, i) =>
          sum + v * working[i].reduce((rowSum, w, j) => rowSum + w * vector[j], 0),
        0
      );

      for (let i = 0; i < dims; i++) {
        for (let j = 0; j < dims; j++) {
          working[i][j] -= eigenvalue * vector[i] * vector[j];
        }
      }

      components.push({
        name: `chthonic-${k + 1}`,
        loadings: vector,
        eigenvalue
      });
    }

    return components;
  }

  private rmse(actual: number[], reconstructed: number[]): number {
    if (actual.length === 0) return 0;
    const total = actual.reduce(
      (sum, value, i) => sum + Math.pow(value - reconstructed[i], 2),
      0
    );
    return Math.sqrt(total / actual.length);
  }
}
