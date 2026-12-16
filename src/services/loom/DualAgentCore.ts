import { discretize, shannonEntropy, SEXAGESIMAL_MAX } from './Sexagesimal';
import { readHexagram } from './IChing';
import type { AgentSnapshot, CentroidState, LoomSnapshot } from '../../types/loom';

const PHI = (1 + Math.sqrt(5)) / 2;
const CENTROID_DIMS = 7;
const WARP_RATE = 0.1;

export class DualAgentCore {
  private tick = 0;
  private alphaStates: number[];
  private betaStates: number[];
  private coupling = PHI - 1;
  private warpMultiplier = 1;
  private centroid: number[] = [];

  constructor(numNodes = 8, blueprint?: number[][]) {
    if (blueprint && blueprint.length > 0) {
      const flat = blueprint.flat().map(value => discretize(value));
      const half = Math.floor(flat.length / 2);
      this.alphaStates = flat.slice(0, numNodes);
      this.betaStates = flat.slice(half, half + numNodes);
      while (this.alphaStates.length < numNodes) {
        this.alphaStates.push(discretize(this.alphaStates.length * PHI * 10));
      }
      while (this.betaStates.length < numNodes) {
        this.betaStates.push(discretize(this.betaStates.length * PHI * 20));
      }
    } else {
      this.alphaStates = Array.from({ length: numNodes }, (_, i) => discretize((i + 1) * PHI * 10));
      this.betaStates = Array.from({ length: numNodes }, (_, i) => discretize((i + 1) * PHI * 20));
    }
  }

  setWarp(multiplier: number): void {
    this.warpMultiplier = Math.max(0, multiplier);
  }

  step(): LoomSnapshot {
    this.tick += 1;

    const n = this.alphaStates.length;
    const nextAlpha = this.alphaStates.map((state, i) => {
      const modulation = Math.sin((this.betaStates[(i + 1) % n] * Math.PI) / 30) * 10;
      return this.warpToward(discretize(Math.round(state + this.coupling * modulation * this.warpMultiplier)), i);
    });
    const nextBeta = this.betaStates.map((state, i) => {
      const modulation = Math.cos((this.alphaStates[(i + 2) % n] * Math.PI) / 30) * 10;
      return this.warpToward(discretize(Math.round(state + this.coupling * modulation * this.warpMultiplier)), i);
    });

    this.alphaStates = nextAlpha;
    this.betaStates = nextBeta;

    const alpha = this.snapshotAgent('yang', this.alphaStates);
    const beta = this.snapshotAgent('yin', this.betaStates);
    const centroid = this.computeCentroid(this.alphaStates);

    const diff =
      this.alphaStates.reduce(
        (sum, state, i) => sum + Math.abs(state - this.betaStates[i]),
        0
      ) / (n * SEXAGESIMAL_MAX);

    return {
      tick: this.tick,
      alpha,
      beta,
      centroid,
      resonance: 1 - diff
    };
  }

  private warpToward(state: number, i: number): number {
    if (this.warpMultiplier === 0 || this.centroid.length === 0) return state;
    const target = this.centroid[i % this.centroid.length];
    return discretize(Math.round(state + (target - state) * WARP_RATE * this.warpMultiplier));
  }

  private computeCentroid(states: number[]): CentroidState {
    const dims: number[] = [];
    for (let j = 0; j < CENTROID_DIMS; j++) {
      const weighted = states.reduce((sum, state, i) => sum + state * (i + 1), 0);
      const totalWeight = states.reduce((sum, _, i) => sum + (i + 1), 0);
      dims.push(discretize(Math.round(weighted / totalWeight)));
    }

    const drift =
      states.reduce((sum, state, i) => sum + Math.abs(state - dims[i % CENTROID_DIMS]), 0) /
      (states.length * SEXAGESIMAL_MAX);

    this.centroid = dims;
    return { dims, barycenterDrift: 1 - drift };
  }

  private snapshotAgent(role: 'yang' | 'yin', states: number[]): AgentSnapshot {
    return {
      role,
      states: [...states],
      entropy: shannonEntropy(states),
      hexagram: readHexagram(states)
    };
  }
}
