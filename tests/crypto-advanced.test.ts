/** Re-computes the hand-worked numbers of the M4 lessons (games, Fiat–Shamir, QAP, sumcheck, pairing, KZG, FRI). */
import { describe, expect, it } from 'vitest';
import { VERIFY, lagrangeMod, modPow, polyEvalMod } from '../src/exercises/registry';

const pw = (b: number, e: number, n = 23) => Number(modPow(BigInt(b), BigInt(e), BigInt(n)));
const m = (a: number, n: number) => ((a % n) + n) % n;
const inv = (a: number, n: number) => Number(VERIFY.modInverse!(m(a, n), n));

describe('EUF-CMA: textbook RSA N = 55', () => {
  it('signatures and forgeries', () => {
    expect(m(3 * 27, 40)).toBe(1);
    expect([2, 3, 6, 4].map((x) => pw(x, 27, 55))).toEqual([18, 42, 41, 49]);
    expect([pw(7, 3, 55), pw(9, 3, 55), pw(41, 3, 55)]).toEqual([13, 14, 6]);
  });
});

describe('Fiat–Shamir', () => {
  it('honest proof', () => {
    const c = m(18 + 2 * 16 + 3, 11);
    const s = m(4 + c * 6, 11);
    expect([c, s]).toEqual([9, 3]);
    expect(pw(2, s)).toBe(m(16 * pw(18, c), 23));
  });
  it('weak-FS forgeries pass verification', () => {
    const forge = (t: number, c: number, s: number) => pw(m(pw(2, s) * inv(t, 23), 23), inv(c, 11));
    expect(m(2 * 13 + 3, 11)).toBe(7);
    expect(forge(13, 7, 5)).toBe(18);
    expect(m(13 * pw(18, 7), 23)).toBe(pw(2, 5));
    expect(forge(3, 3, 2)).toBe(6);
    expect(m(3 * pw(6, 3), 23)).toBe(pw(2, 2));
  });
});

describe('QAP of x³ + 2x + 1 = 34', () => {
  const p = 1000003;
  const at = (ys: number[], x: number) => lagrangeMod([1, ys[0]!, 2, ys[1]!, 3, ys[2]!], x, p);
  it('interpolated values and quotient', () => {
    const [A, B, C] = [[3, 9, 34], [3, 3, 1], [9, 27, 34]];
    expect([at(A!, 0), at(B!, 0), at(C!, 0)]).toEqual([16, 1, m(-20, p)]);
    expect([at(A!, 4), at(B!, 4), at(C!, 4)]).toEqual([78, m(-3, p), 30]);
    expect(78 * -3 - 30).toBe(-44 * 6);
    expect(16 + 20).toBe(-6 * -6);
  });
});

describe('sumcheck', () => {
  const g = (a: number, b: number) => 2 * a * b + a + 3 * b + 1;
  const h = (a: number, b: number) => 3 * a * b + 2 * a + b;
  it('worked example over F_17', () => {
    expect(g(0, 0) + g(0, 1) + g(1, 0) + g(1, 1)).toBe(14);
    for (let x = 0; x < 17; x++) {
      expect(g(x, 0) + g(x, 1)).toBe(4 * x + 5);
      expect(g(4, x)).toBe(8 * x + 4 + 3 * x + 1);
      expect(h(x, 0) + h(x, 1)).toBe(7 * x + 1);
    }
    expect(m(4 * 4 + 5, 17)).toBe(4);
    expect(m(5 + 16, 17)).toBe(4);
    expect(m(g(4, 2), 17)).toBe(10);
    expect(m(11 * 2 + 5, 17)).toBe(10);
  });
});

describe('pairing and KZG in the exponent model (order 11)', () => {
  const e = (a: number, b: number) => pw(2, m(a * b, 11));
  it('BLS', () => {
    expect(e(4, 1)).toBe(e(5, 3));
    expect(e(4, 1)).toBe(16);
    expect(e(7, 1)).toBe(m(e(5, 3) * e(2, 7), 23));
    expect(e(7, 1)).toBe(13);
  });
  it('KZG open and forge', () => {
    const f = (x: number) => polyEvalMod([1, 3, 2], x, 11);
    expect([f(5), f(2)]).toEqual([9, 1]);
    expect(e(9 - 1, 1)).toBe(e(10, 5 - 2));
    expect(e(9 - 7, 1)).toBe(e(8, 5 - 2));
    const g = (x: number) => polyEvalMod([1, 4, 1], x, 11);
    expect([g(6), g(3)]).toEqual([6, 0]);
    expect(m(2 * 3, 11)).toBe(6);
    expect(m(4 * 3, 11)).toBe(m(6 - 5, 11));
  });
});

describe('FRI folding over F_17', () => {
  it('folded value matches the two-point formula', () => {
    const f = (x: number) => polyEvalMod([1, 5, 2, 3], x, 17);
    expect([f(2), f(-2)]).toEqual([1, 11]);
    for (let x = 1; x < 17; x++) {
      const fold = m((f(x) + f(-x)) * inv(2, 17) + 4 * (f(x) - f(-x)) * inv(2 * x, 17), 17);
      expect(fold).toBe(m(11 + 9 * x * x, 17));
    }
    expect(m(11 + 2 * 9, 17)).toBe(12);
  });
});
