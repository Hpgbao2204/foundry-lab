import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { GATES, apply, bloch, parseCircuit, phase, probabilities, qftCircuit, run, sample, zero, type State } from '../src/lib/quantum';

const go = (n: number, c: string, s?: State) => run(n, parseCircuit(c, n), s);
const close = (a: ArrayLike<number>, b: number[], d = 9) => { expect(a.length).toBe(b.length); b.forEach((x, i) => expect(a[i]).toBeCloseTo(x, d)); };

/** A fixed, non-trivial 3-qubit state. */
const messy = () => go(3, 'H 0; T 0; H 1; CX 0 2; P(37) 2; H 2; CP(71) 1 2; Y 1; H 1');

describe('quantum simulator', () => {
  it('every gate is unitary', () => {
    for (const g of [...Object.values(GATES), phase(1.234)]) {
      const s = apply(messy(), g, 1);
      expect(probabilities(s).reduce((a, b) => a + b)).toBeCloseTo(1, 12);
    }
  });
  it('gate identities: H² = I, HZH = X, S² = Z, T² = S, Y = iXZ up to phase', () => {
    for (const [a, b] of [['H 1; H 1', ''], ['H 1; Z 1; H 1', 'X 1'], ['S 1; S 1', 'Z 1'], ['T 1; T 1', 'S 1'], ['P(45) 2', 'T 2'], ['SWAP 0 2; SWAP 2 0', '']] as const) {
      const x = go(3, a, messy()), y = go(3, b, messy());
      close(x.re, [...y.re]); close(x.im, [...y.im]);
    }
  });
  it('qubit 0 is the leftmost symbol; controls must all be 1', () => {
    expect(probabilities(go(3, 'X 0'))[0b100]).toBe(1);
    expect(probabilities(go(3, 'X 0; CX 0 2'))[0b101]).toBe(1);
    expect(probabilities(go(3, 'X 0; CCX 0 1 2'))[0b100]).toBe(1);
    expect(probabilities(go(3, 'X 0; X 1; CCX 0 1 2'))[0b111]).toBe(1);
  });
  it('QFT circuit matches the definition for every basis state', () => {
    for (const n of [1, 2, 3, 4]) {
      const Q = 1 << n;
      for (let x = 0; x < Q; x++) {
        const s0 = zero(n); s0.re[0] = 0; s0.re[x] = 1;
        const s = go(n, qftCircuit(n), s0);
        for (let y = 0; y < Q; y++) {
          expect(s.re[y]).toBeCloseTo(Math.cos((2 * Math.PI * x * y) / Q) / Math.sqrt(Q), 9);
          expect(s.im[y]).toBeCloseTo(Math.sin((2 * Math.PI * x * y) / Q) / Math.sqrt(Q), 9);
        }
      }
    }
  });
  it('Bloch vectors', () => {
    close(bloch(zero(1), 0), [0, 0, 1]);
    close(bloch(go(1, 'H 0'), 0), [1, 0, 0]);
    close(bloch(go(1, 'H 0; S 0'), 0), [0, 1, 0]);
    close(bloch(go(2, 'H 0; CX 0 1'), 1), [0, 0, 0]);
  });
  it('sampling follows the probabilities', () => {
    let k = 0;
    expect(sample(go(1, 'H 0'), 100, () => ((k++ % 100) + 0.5) / 100)).toEqual([50, 50]);
    expect(sample(go(2, 'X 1'), 10)).toEqual([0, 10, 0, 0]);
  });
  it('reports bad circuits', () => {
    for (const bad of ['Q 0', 'H', 'H 2', 'CX 0 0', 'CX 0', 'P 0', 'H(90) 0']) expect(() => parseCircuit(bad, 2), bad).toThrow();
    expect(parseCircuit(' h 0 ;; cx 0 1\n', 2)).toHaveLength(2);
    expect(() => zero(6)).toThrow();
  });
});

describe('numbers in the quantum lessons', () => {
  it('circuits', () => {
    close(probabilities(go(1, 'H 0; Z 0; H 0')), [0, 1]);
    close(probabilities(go(2, 'H 0; H 1; Z 0; Z 1; H 0; H 1')), [0, 0, 0, 1]);
    close(probabilities(go(2, 'H 0; H 1; CZ 0 1; H 0; H 1')), [0.25, 0.25, 0.25, 0.25]); // broken promise
    const tail = 'H 0; H 1; X 0; X 1; CZ 0 1; X 0; X 1; H 0; H 1';
    close(probabilities(go(2, `H 0; H 1; CZ 0 1; ${tail}`)), [0, 0, 0, 1]);
    close(probabilities(go(2, `H 0; H 1; X 1; CZ 0 1; X 1; ${tail}`)), [0, 0, 1, 0]);
    const peaks = [0.25, 0, 0.25, 0, 0.25, 0, 0.25, 0];
    close(probabilities(go(3, `H 0; ${qftCircuit(3)}`)), peaks);
    close(probabilities(go(3, `X 2; H 0; ${qftCircuit(3)}`)), peaks);
  });
  it('Grover probabilities', () => {
    const p = (N: number, k: number) => Math.sin((2 * k + 1) * Math.asin(1 / Math.sqrt(N))) ** 2;
    expect(p(8, 1)).toBeCloseTo(25 / 32, 12);
    expect(p(8, 2)).toBeCloseTo(0.945, 3);
    expect(p(8, 3)).toBeCloseTo(0.33, 2);
  });
  it('every circuit in content/quantum parses', () => {
    let seen = 0;
    for (const f of readdirSync('content/quantum')) {
      for (const m of readFileSync(`content/quantum/${f}`, 'utf8').matchAll(/<QuantumLab qubits=\{(\d)\} circuit="([^"]+)"/g)) {
        expect(() => go(Number(m[1]), m[2]!)).not.toThrow();
        seen++;
      }
    }
    expect(seen).toBe(5);
  });
});
