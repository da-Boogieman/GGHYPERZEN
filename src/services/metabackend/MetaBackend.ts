import { ChthonicPCA } from '../chthonic/ChthonicPCA';
import { ChthonicSchema, InverseVerificationResult } from '../../types/chthonic';
import { ConsciousnessCore } from '../consciousness/ConsciousnessCore';
import { SecurityCore } from '../security/SecurityCore';
import { FocusCore } from '../focus/FocusCore';
import { ComplexMath } from '../quantum/core/ComplexMath';

export interface MetaBackendNode {
  name: string;
  describe(): string;
  snapshot(): Promise<number[]>;
}

const SEAL_ROUNDS = 5;

export class MetaBackend {
  private static instance: MetaBackend;
  private nodes: MetaBackendNode[];

  private constructor() {
    this.nodes = [
      this.quantumNode(),
      this.consciousnessNode(),
      this.securityNode(),
      this.focusNode()
    ];
  }

  static getInstance(): MetaBackend {
    if (!MetaBackend.instance) {
      MetaBackend.instance = new MetaBackend();
    }
    return MetaBackend.instance;
  }

  listNodes(): string[] {
    return this.nodes.map(node => node.name);
  }

  async sealSchema(componentCount = 4): Promise<ChthonicSchema> {
    const { names, rows } = await this.capture(SEAL_ROUNDS);
    return ChthonicPCA.getInstance().seal(rows, names, componentCount);
  }

  async inverseVerify(): Promise<InverseVerificationResult> {
    const schema = ChthonicPCA.getInstance().getSchema();
    if (!schema) {
      throw new Error('No chthonic schema sealed');
    }

    const { rows } = await this.capture(1);
    return ChthonicPCA.getInstance().verifyInverse(rows[0], this.nodeSlices(schema.dimensionNames));
  }

  private async capture(rounds: number): Promise<{ names: string[]; rows: number[][] }> {
    const names: string[] = [];
    const rows: number[][] = [];

    for (let round = 0; round < rounds; round++) {
      const snapshots: number[][] = [];
      for (const node of this.nodes) {
        snapshots.push(await node.snapshot());
      }

      if (round === 0) {
        this.nodes.forEach((node, i) => {
          for (let j = 0; j < snapshots[i].length; j++) {
            names.push(`${node.name}.${j}`);
          }
        });
      }

      const row = snapshots.flat();
      if (rows.length > 0 && row.length !== rows[0].length) {
        throw new Error('Metabackend nodes changed dimension between rounds');
      }
      rows.push(row);
    }

    return { names, rows };
  }

  private nodeSlices(dimensionNames: string[]): { node: string; start: number; length: number }[] {
    const slices: { node: string; start: number; length: number }[] = [];
    let cursor = 0;

    for (const node of this.nodes) {
      const length = dimensionNames.filter(name => name.startsWith(`${node.name}.`)).length;
      slices.push({ node: node.name, start: cursor, length });
      cursor += length;
    }

    return slices;
  }

  private quantumNode(): MetaBackendNode {
    return {
      name: 'quantum',
      describe: () => 'Trillion-Dollar Equation field at 432 Hz',
      snapshot: async () => {
        const state = await ConsciousnessCore.getInstance().processConsciousness([
          { real: 1, imaginary: 0 }
        ]);

        const entanglement = [...state.entanglement.values()];
        const avgEntanglement =
          entanglement.reduce((sum, value) => sum + value, 0) / Math.max(1, entanglement.length);
        const meanMagnitude =
          state.waveFunction.reduce((sum, wave) => sum + ComplexMath.magnitude(wave), 0) /
          Math.max(1, state.waveFunction.length);
        const probabilityMean =
          state.superposition.reduce((sum, value) => sum + value, 0) /
          Math.max(1, state.superposition.length);

        return [state.coherence, probabilityMean, avgEntanglement, meanMagnitude];
      }
    };
  }

  private consciousnessNode(): MetaBackendNode {
    return {
      name: 'consciousness',
      describe: () => 'Awareness depth across 32 processing nodes',
      snapshot: async () => {
        const core = ConsciousnessCore.getInstance();
        return [core.getAwarenessLevel(), 32];
      }
    };
  }

  private securityNode(): MetaBackendNode {
    return {
      name: 'security',
      describe: () => 'Soul-signature tokens and master keys',
      snapshot: async () => {
        const core = SecurityCore.getInstance();
        return [
          core.isInitialized() ? 1 : 0,
          core.getTokenCount(),
          core.getMasterKeyCount(),
          core.getUniversalKeyCount()
        ];
      }
    };
  }

  private focusNode(): MetaBackendNode {
    return {
      name: 'focus',
      describe: () => 'Hero loop sessions, streaks and depth',
      snapshot: async () => {
        const state = FocusCore.getInstance().getState();
        const last = state.completed[state.completed.length - 1];

        return [
          state.active ? 1 : 0,
          state.completed.length,
          Math.min(state.totalMinutes, 100) / 100,
          Math.min(state.streak, 10) / 10,
          last ? last.coherence : 0
        ];
      }
    };
  }
}
