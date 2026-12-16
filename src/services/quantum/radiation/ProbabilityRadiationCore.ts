import { Complex } from '../../../types/quantum';
import { ComplexMath } from '../core/ComplexMath';
import { TrillionDollarEquation } from '../equations/TrillionDollarEquation';

export interface RadiationResult {
  radiatedStates: Complex[];
  probabilityField: number[];
  radiationPattern: {
    frequency: number;
    amplitude: number;
    phase: number;
  }[];
}

export class ProbabilityRadiationCore {
  private static instance: ProbabilityRadiationCore;
  private equation: TrillionDollarEquation;

  private constructor() {
    this.equation = TrillionDollarEquation.getInstance();
  }

  static getInstance(): ProbabilityRadiationCore {
    if (!ProbabilityRadiationCore.instance) {
      ProbabilityRadiationCore.instance = new ProbabilityRadiationCore();
    }
    return ProbabilityRadiationCore.instance;
  }

  async radiateQuantumProbabilities(state: Complex[]): Promise<RadiationResult> {
    const unifiedField = this.equation.calculateUnifiedField(state);

    const radiationPattern = this.calculateRadiationPattern(unifiedField);
    const radiatedStates = this.applyQuantumTunneling(unifiedField, radiationPattern);
    const probabilityField = this.calculateProbabilityField(radiatedStates);

    return {
      radiatedStates,
      probabilityField,
      radiationPattern
    };
  }

  private calculateRadiationPattern(field: Complex[]): RadiationResult['radiationPattern'] {
    return field.map(state => {
      const magnitude = ComplexMath.magnitude(state);
      const phase = ComplexMath.phase(state);

      return {
        frequency: magnitude * 432,
        amplitude: Math.sqrt(Math.max(magnitude, 0)),
        phase
      };
    });
  }

  private applyQuantumTunneling(
    field: Complex[],
    pattern: RadiationResult['radiationPattern']
  ): Complex[] {
    return field.map((state, i) => {
      const radiation = pattern[i];
      const tunnelingFactor = Math.exp(-radiation.amplitude);

      return {
        real: state.real * (1 + tunnelingFactor),
        imaginary: state.imaginary * (1 + tunnelingFactor)
      };
    });
  }

  private calculateProbabilityField(states: Complex[]): number[] {
    const total = states.reduce((sum, state) => sum + ComplexMath.magnitude(state), 0);

    if (total === 0) {
      return states.map(() => 0);
    }

    return states.map(state => ComplexMath.magnitude(state) / total);
  }
}
