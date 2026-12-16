export const SEXAGESIMAL_MAX = 59;
export const VOID_STATE = 59;

export function discretize(value: number): number {
  const base = ((Math.round(Math.abs(value)) % 60) + 60) % 60;
  return base === 0 ? VOID_STATE : base;
}

export function voidAdd(a: number, b: number): number {
  return discretize(a + b);
}

export function voidMultiply(a: number, b: number): number {
  return discretize(a * b);
}

export function normalizeToState(value: number, min: number, max: number): number {
  if (max === min) return VOID_STATE;
  const unit = (value - min) / (max - min);
  return discretize(Math.round(unit * (SEXAGESIMAL_MAX - 1) + 1));
}

export function shannonEntropy(states: number[]): number {
  if (states.length === 0) return 0;

  const bins = 6;
  const histogram = new Array<number>(bins).fill(0);
  for (const state of states) {
    histogram[Math.min(bins - 1, Math.floor(state / 10))] += 1;
  }

  const total = states.length;
  return -histogram
    .filter(count => count > 0)
    .reduce((sum, count) => {
      const p = count / total;
      return sum + p * Math.log2(p);
    }, 0) / Math.log2(bins);
}
