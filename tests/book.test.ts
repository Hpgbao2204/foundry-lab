import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { chapterHasPage, chapters } from '../src/engine/book';

const read = (id: string) => readFileSync(`content/book/${id}.md`, 'utf8');
const modpow = (b: bigint, e: bigint, m: bigint): bigint => {
  let r = 1n;
  b %= m;
  for (; e > 0n; e >>= 1n, b = (b * b) % m) if (e & 1n) r = (r * b) % m;
  return r;
};
const inv = (a: bigint, m: bigint) => modpow(a, m - 2n, m); // m prime
const round = (num: bigint, den: bigint) => (2n * num + den) / (2n * den); // nearest, half up, num >= 0

describe('book structure', () => {
  it('every chapter in the contents has a page, a source and a self-check', () => {
    expect(new Set(chapters.map((c) => c.id)).size).toBe(chapters.length);
    for (const c of chapters) {
      expect(chapterHasPage(c.id), c.id).toBe(true);
      expect(c.sources.length, c.id).toBeGreaterThan(0);
      const md = read(c.id);
      expect(md, c.id).toContain('## Check yourself');
      expect(md.split('$$').length % 2, `${c.id}: unbalanced $$`).toBe(1);
    }
    const lessonIds = new Set(
      readdirSync('content', { recursive: true, encoding: 'utf8' })
        .filter((f) => f.endsWith('.mdx'))
        .map((f) => readFileSync(`content/${f}`, 'utf8').match(/^id:\s*(\S+)/m)?.[1]),
    );
    for (const c of chapters)
      for (const [, id] of read(c.id).matchAll(/\]\(\/lesson\/([^)]+)\)/g)) expect(lessonIds.has(id), `${c.id} → ${id}`).toBe(true);
    const files = readdirSync('content/book').filter((f) => f.endsWith('.md')).map((f) => f.slice(0, -3));
    expect(files.sort()).toEqual(chapters.map((c) => c.id).sort());
  });
});

describe('book numbers', () => {
  it('DHKEM toy example (kem)', () => {
    const p = 23n;
    expect(modpow(5n, 15n, p)).toBe(19n);
    expect(modpow(5n, 6n, p)).toBe(8n);
    expect(modpow(19n, 6n, p)).toBe(2n);
    expect(modpow(8n, 15n, p)).toBe(2n);
  });

  it('ML-KEM sizes and compression', () => {
    const sets = [[2, 10, 4, 800, 1632, 768], [3, 10, 4, 1184, 2400, 1088], [4, 11, 5, 1568, 3168, 1568]];
    for (const [k, du, dv, ek, dk, ct] of sets) {
      expect(384 * k! + 32).toBe(ek);
      expect(768 * k! + 96).toBe(dk);
      expect(32 * (du! * k! + dv!)).toBe(ct);
    }
    const q = 3329n;
    const c1 = (x: bigint) => round(2n * x, q) % 2n;
    expect([0n, 832n, 833n, 1665n, 2496n, 2497n, 3328n].map(c1)).toEqual([0n, 0n, 1n, 1n, 1n, 0n, 0n]);
    expect(round(q, 2n)).toBe(1665n);
    expect(round(1024n * 1000n, q)).toBe(308n);
    expect(round(q * 308n, 1024n)).toBe(1001n);
  });

  it('HPKE: P-521 secret key is 66 bytes', () => {
    expect(Math.ceil(521 / 8)).toBe(66);
    expect(0x0102).toBe(258);
  });

  it('VRF toy example', () => {
    const [p, q, g, x, k, c] = [23n, 11n, 2n, 3n, 7n, 4n];
    const Y = modpow(g, x, p);
    const H = modpow(g, 5n, p);
    const G = modpow(H, x, p);
    const s = (k + c * x) % q;
    expect([Y, H, G, s]).toEqual([8n, 9n, 16n, 8n]);
    expect(modpow(g, k, p)).toBe(13n);
    expect(modpow(H, k, p)).toBe(4n);
    const U = (modpow(g, s, p) * inv(modpow(Y, c, p), p)) % p;
    const V = (modpow(H, s, p) * inv(modpow(G, c, p), p)) % p;
    expect([U, V]).toEqual([13n, 4n]);
    expect([33 + 16 + 32, 32 + 16 + 32]).toEqual([81, 80]);
  });

  it('OPRF and POPRF toy examples', () => {
    const [p, q, sk, P, r] = [23n, 11n, 3n, 9n, 5n];
    const blinded = modpow(P, r, p);
    const evaluated = modpow(blinded, sk, p);
    const rinv = modpow(r, q - 2n, q);
    expect([blinded, evaluated, rinv]).toEqual([8n, 6n, 9n]);
    expect(modpow(evaluated, rinv, p)).toBe(modpow(P, sk, p));
    expect(modpow(P, sk, p)).toBe(16n);
    const t = sk + 2n;
    const tinv = modpow(t, q - 2n, q);
    expect(tinv).toBe(9n);
    const ev2 = modpow(blinded, tinv, p);
    expect(ev2).toBe(9n);
    expect(modpow(ev2, rinv, p)).toBe(2n);
    expect(modpow(P, tinv, p)).toBe(2n);
    expect(modpow(2n, t, p)).toBe((modpow(2n, sk, p) * modpow(2n, 2n, p)) % p);
    expect(128 - 40 / 2).toBe(108);
  });

  it('EIP-1559 base fee examples', () => {
    const next = (b: bigint, g: bigint, T: bigint) =>
      g > T ? b + [b * (g - T) / T / 8n, 1n].reduce((a, c) => (a > c ? a : c)) : b - b * (T - g) / T / 8n;
    const b = 100n * 10n ** 9n;
    const T = 15_000_000n;
    expect(next(b, 30_000_000n, T)).toBe(112_500_000_000n);
    expect(next(b, 0n, T)).toBe(87_500_000_000n);
    expect(Number(next(b, 20_000_000n, T)) / 1e9).toBeCloseTo(104.17, 2);
    expect(next(b, T, T)).toBe(b);
    expect(next(8n, T + 1n, T)).toBe(9n);
    expect(Math.min(50, 30 + 3)).toBe(33);
    expect(1.125 ** 10).toBeCloseTo(3.25, 2);
  });

  it('EIP-4844 blob numbers', () => {
    const fake = (f: bigint, n: bigint, d: bigint) => {
      let i = 1n, out = 0n, acc = f * d;
      while (acc > 0n) {
        out += acc;
        acc = (acc * n) / (d * i);
        i += 1n;
      }
      return out / d;
    };
    const table: [number, bigint][] = [[0, 1n], [10, 3n], [20, 10n], [50, 361n], [100, 130392n]];
    for (const [n, price] of table) expect(fake(1n, 393216n * BigInt(n), 3338477n)).toBe(price);
    expect(4096 * 32).toBe(131072);
    expect(2 ** 17).toBe(131072);
    expect(Math.exp(393216 / 3338477)).toBeCloseTo(1.125, 3);
    expect((4096 * 32 * 12) / 86400).toBeCloseTo(18.2, 1); // 4096 epochs of 32 slots × 12 s, in days
    expect(32 + 32 + 32 + 48 + 48).toBe(192);
  });

  it('did:key prefixes and did:web URLs (did)', () => {
    const ALPHA = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
    const b58 = (bytes: number[]) => {
      let n = bytes.reduce((a, b) => a * 256n + BigInt(b), 0n);
      let out = '';
      while (n > 0n) { out = ALPHA[Number(n % 58n)] + out; n /= 58n; }
      for (const b of bytes) { if (b !== 0) break; out = '1' + out; }
      return out;
    };
    const cases: [number[], number, number, string][] = [
      [[0xed, 0x01], 32, 0, 'z6Mk'],
      [[0xe7, 0x01], 33, 2, 'zQ3s'],
      [[0x80, 0x24], 33, 2, 'zDn'],
    ];
    for (const [prefix, len, first, want] of cases)
      for (const fill of [0, 0x5a, 0xff]) {
        const key = Array(len).fill(fill);
        if (len === 33) key[0] = fill > 0x80 ? 3 : first; // compressed point starts with 02 or 03
        expect('z' + b58([...prefix, ...key]), `${want} fill ${fill}`).toMatch(new RegExp('^' + want));
      }
    const web = (did: string) => {
      const parts = did.replace(/^did:web:/, '').split(':').map(decodeURIComponent);
      return 'https://' + (parts.length === 1 ? parts[0] + '/.well-known' : parts.join('/')) + '/did.json';
    };
    expect(web('did:web:w3c-ccg.github.io')).toBe('https://w3c-ccg.github.io/.well-known/did.json');
    expect(web('did:web:w3c-ccg.github.io:user:alice')).toBe('https://w3c-ccg.github.io/user/alice/did.json');
    expect(web('did:web:example.com%3A3000:user:alice')).toBe('https://example.com:3000/user/alice/did.json');
  });

  it('EIP-7702 delegation indicator is 23 bytes', () => {
    expect(3 + 20).toBe(23);
    expect(25000 - 12500).toBe(12500);
  });
});

describe('book progress', () => {
  it('remembers the last chapter and every chapter opened', async () => {
    const { db } = await import('../src/db/db');
    const { bookProgress, markChapterOpened } = await import('../src/engine/bookProgress');
    await db.settings.bulkDelete(['book:last', 'book:read']);
    await markChapterOpened('hpke');
    await markChapterOpened('vrf');
    await markChapterOpened('hpke');
    const p = await bookProgress();
    expect(p.last).toBe('hpke');
    expect([...p.read]).toEqual(['hpke', 'vrf']);
  });
});
