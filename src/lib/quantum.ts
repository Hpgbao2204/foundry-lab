/**
 * Small statevector simulator. Qubit 0 is the leftmost symbol of the ket: |q0 q1 … q(n−1)⟩,
 * so it is the most significant bit of the index.
 */
export const MAX_QUBITS = 5;

export interface State {
  n: number;
  re: Float64Array;
  im: Float64Array;
}

/** 2×2 complex matrix as [a, b, c, d], each entry [re, im]. */
export type Gate = [[number, number], [number, number], [number, number], [number, number]];

const h = Math.SQRT1_2;
export const phase = (theta: number): Gate => [[1, 0], [0, 0], [0, 0], [Math.cos(theta), Math.sin(theta)]];
export const GATES: Record<string, Gate> = {
  X: [[0, 0], [1, 0], [1, 0], [0, 0]],
  Y: [[0, 0], [0, -1], [0, 1], [0, 0]],
  Z: [[1, 0], [0, 0], [0, 0], [-1, 0]],
  H: [[h, 0], [h, 0], [h, 0], [-h, 0]],
  S: [[1, 0], [0, 0], [0, 0], [0, 1]],
  T: [[1, 0], [0, 0], [0, 0], [h, h]],
};

export function zero(n: number): State {
  if (!Number.isInteger(n) || n < 1 || n > MAX_QUBITS) throw new Error(`Use 1 to ${MAX_QUBITS} qubits.`);
  const s = { n, re: new Float64Array(1 << n), im: new Float64Array(1 << n) };
  s.re[0] = 1;
  return s;
}

/** Apply a one-qubit gate to `target` on the basis states where every control is 1. Returns a new state. */
export function apply(s: State, [a, b, c, d]: Gate, target: number, controls: number[] = []): State {
  const bit = 1 << (s.n - 1 - target);
  const mask = controls.reduce((m, q) => m | (1 << (s.n - 1 - q)), 0);
  const re = s.re.slice(), im = s.im.slice();
  for (let i = 0; i < re.length; i++) {
    if (i & bit || (i & mask) !== mask) continue;
    const j = i | bit;
    const xr = s.re[i]!, xi = s.im[i]!, yr = s.re[j]!, yi = s.im[j]!;
    re[i] = a[0] * xr - a[1] * xi + b[0] * yr - b[1] * yi;
    im[i] = a[0] * xi + a[1] * xr + b[0] * yi + b[1] * yr;
    re[j] = c[0] * xr - c[1] * xi + d[0] * yr - d[1] * yi;
    im[j] = c[0] * xi + c[1] * xr + d[0] * yi + d[1] * yr;
  }
  return { n: s.n, re, im };
}

export interface Op {
  name: string; // X, H, P…
  gate: Gate;
  target: number;
  controls: number[];
  label: string;
}

/**
 * Parse "H 0; CX 0 1; CCZ 0 1 2; P(90) 1; CP(45) 0 1; SWAP 0 1". Leading C's are controls,
 * listed before the target. Angles are in degrees. Throws with a readable message.
 */
export function parseCircuit(text: string, n: number): Op[] {
  return text.split(/[;\n]+/).map((t) => t.trim()).filter(Boolean).flatMap((t): Op[] => {
    const m = /^(C*)(SWAP|[XYZHSTP])(?:\((-?\d+(?:\.\d+)?)\))?((?:\s+\d+)+)$/i.exec(t);
    if (!m) throw new Error(`Cannot read "${t}". Try: H 0; CX 0 1; P(90) 1`);
    const name = m[2]!.toUpperCase();
    const qs = m[4]!.trim().split(/\s+/).map(Number);
    if (qs.some((q) => q >= n)) throw new Error(`"${t}": qubits are numbered 0 to ${n - 1}.`);
    if (new Set(qs).size !== qs.length) throw new Error(`"${t}": use different qubits.`);
    if ((name === 'P') !== (m[3] !== undefined)) throw new Error(name === 'P' ? `"${t}": P needs an angle, like P(90).` : `"${t}": only P takes an angle.`);
    const want = m[1]!.length + (name === 'SWAP' ? 2 : 1);
    if (qs.length !== want) throw new Error(`"${t}" needs ${want} qubit number${want > 1 ? 's' : ''}.`);
    if (name === 'SWAP') {
      const c = qs.slice(0, -2), [a, b] = qs.slice(-2) as [number, number];
      return [[a, b], [b, a], [a, b]].map(([x, y]) => ({ name: 'X', gate: GATES.X!, target: y!, controls: [...c, x!], label: 'X' }));
    }
    return [{ name, gate: name === 'P' ? phase((Number(m[3]) * Math.PI) / 180) : GATES[name]!, target: qs.at(-1)!, controls: qs.slice(0, -1), label: name === 'P' ? `${Number(m[3])}°` : name }];
  });
}

export const run = (n: number, ops: Op[], start = zero(n)): State => ops.reduce((s, o) => apply(s, o.gate, o.target, o.controls), start);

export const probabilities = (s: State): number[] => [...s.re].map((r, i) => r * r + s.im[i]! ** 2);

export const ket = (i: number, n: number) => `|${i.toString(2).padStart(n, '0')}⟩`;

/** Bloch vector of one qubit. Length 1 = the qubit has its own pure state, shorter = entangled with the rest. */
export function bloch(s: State, q: number): [number, number, number] {
  const bit = 1 << (s.n - 1 - q);
  let x = 0, y = 0, z = 0;
  for (let i = 0; i < s.re.length; i++) {
    const p = s.re[i]! ** 2 + s.im[i]! ** 2;
    if (i & bit) { z -= p; continue; }
    z += p;
    const j = i | bit;
    x += 2 * (s.re[i]! * s.re[j]! + s.im[i]! * s.im[j]!);
    y += 2 * (s.re[i]! * s.im[j]! - s.im[i]! * s.re[j]!);
  }
  return [x, y, z];
}

/** Draw `shots` measurement results of all qubits; returns a count for every basis state. */
export function sample(s: State, shots: number, rand: () => number = Math.random): number[] {
  const p = probabilities(s), counts = p.map(() => 0);
  for (let k = 0; k < shots; k++) {
    let r = rand(), i = 0;
    while (i < p.length - 1 && (r -= p[i]!) >= 0) i++;
    counts[i]!++;
  }
  return counts;
}

/** Quantum Fourier transform |x⟩ → 2^(−n/2) Σ_y e^(2πi·xy/2^n) |y⟩, as circuit text. */
export function qftCircuit(n: number): string {
  const ops: string[] = [];
  for (let q = 0; q < n; q++) {
    ops.push(`H ${q}`);
    for (let k = q + 1; k < n; k++) ops.push(`CP(${180 / 2 ** (k - q)}) ${k} ${q}`);
  }
  for (let q = 0; q < n >> 1; q++) ops.push(`SWAP ${q} ${n - 1 - q}`);
  return ops.join('; ');
}
