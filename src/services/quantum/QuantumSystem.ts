import { Complex, QuantumState, BiologicalMetrics, ConsciousnessMatrix } from '../../types/quantum';
import { ComplexMath } from './core/ComplexMath';
import { ProbabilityRadiationCore } from './radiation/ProbabilityRadiationCore';
import { TrillionDollarEquation } from './equations/TrillionDollarEquation';

export class QuantumSystem {
  private equation: TrillionDollarEquation;
  private radiation: ProbabilityRadiationCore;
  private nodeCount: number;
  private bioMetrics: BiologicalMetrics;
  private consciousnessMatrix: ConsciousnessMatrix;
  private initialized = false;

  constructor(
    nodeCount: number,
    bioMetrics: BiologicalMetrics,
    consciousnessMatrix: ConsciousnessMatrix
  ) {
    this.nodeCount = nodeCount;
    this.bioMetrics = bioMetrics;
    this.consciousnessMatrix = consciousnessMatrix;
    this.equation = TrillionDollarEquation.getInstance();
    this.radiation = ProbabilityRadiationCore.getInstance();
  }

  async initialize(): Promise<void> {
    if (this.initialized) return;

    const calibration = await this.processQuantumState([{ real: 1, imaginary: 0 }]);
    if (calibration.coherence < 0.5) {
      throw new Error('Insufficient quantum coherence for system initialization');
    }

    this.initialized = true;
  }

  isInitialized(): boolean {
    return this.initialized;
  }

  async processQuantumState(input: Complex[]): Promise<QuantumState> {
    const unifiedField = this.equation.calculateUnifiedField(input);
    const radiation = await this.radiation.radiateQuantumProbabilities(unifiedField);

    const bioSignal = this.convertToBioSignal(radiation.radiatedStates);
    const waveFunction = this.normalizeState(bioSignal);

    return {
      superposition: radiation.probabilityField,
      entanglement: this.calculateEntanglement(waveFunction),
      coherence: this.calculateCoherence(waveFunction),
      waveFunction
    };
  }

  private convertToBioSignal(states: Complex[]): Complex[] {
    const coupling = this.bioMetrics.quantumBioCoupling;
    const energy = this.bioMetrics.energyLevel / 100;

    return states.map(state => ({
      real: state.real * coupling * energy,
      imaginary: state.imaginary * coupling * energy
    }));
  }

  private normalizeState(states: Complex[]): Complex[] {
    const totalMagnitude = states.reduce(
      (sum, state) => sum + ComplexMath.magnitude(state),
      0
    );

    if (totalMagnitude === 0) {
      return states;
    }

    return states.map(state => ({
      real: state.real / totalMagnitude,
      imaginary: state.imaginary / totalMagnitude
    }));
  }

  private calculateCoherence(states: Complex[]): number {
    if (states.length === 0) return 0;

    const meanMagnitude =
      states.reduce((sum, state) => sum + ComplexMath.magnitude(state), 0) /
      states.length;

    const variance =
      states.reduce(
        (sum, state) =>
          sum + Math.pow(ComplexMath.magnitude(state) - meanMagnitude, 2),
        0
      ) / states.length;

    const depthFactor = Math.min(this.consciousnessMatrix.awarenessDepth, 1);
    return Math.max(0, Math.min(1, 1 - variance * this.nodeCount * depthFactor));
  }

  private calculateEntanglement(states: Complex[]): Map<string, number> {
    const entanglement = new Map<string, number>();

    for (let i = 0; i < states.length; i++) {
      for (let j = i + 1; j < states.length; j++) {
        const correlation = Math.abs(
          ComplexMath.magnitude(states[i]) - ComplexMath.magnitude(states[j])
        );
        entanglement.set(`${i}:${j}`, 1 - correlation);
      }
    }

    return entanglement;
  }
}
