import { describe, expect, it } from 'vitest';
import keywords from '../content/keywords.json';
import { decode, phraseRegex, studyPath } from '../src/engine/decoder';
import { lessonExists, prerequisitesOf } from '../src/engine/content';

const top = (s: string, n = 3) => decode(s).slice(0, n).map((x) => x.lesson.id);

describe('paper decoder', () => {
  it('keywords.json only names existing lessons', () => {
    for (const id of Object.keys(keywords)) expect(lessonExists(id), id).toBe(true);
  });
  it('matches whole phrases, plurals, and hyphen variants, but not parts of words', () => {
    expect('Fiat–Shamir'.replace('–', '-')).toMatch(phraseRegex('Fiat-Shamir'));
    expect('side channels leak').toMatch(phraseRegex('side-channel'));
    expect('a vector').not.toMatch(phraseRegex('Tor'));
    expect('tor the verb').not.toMatch(phraseRegex('TLS'));
    expect('the committee').not.toMatch(phraseRegex('TEE'));
  });
  it('ranks the right lessons first', () => {
    expect(top('We present a coverage-guided fuzzer for smart contracts that finds reentrancy bugs on Ethereum.')).toEqual(
      expect.arrayContaining(['sec.fuzz.coverage', 'sec.chain.defi-attacks']),
    );
    expect(top('Detecting under-constrained bugs in Circom zero-knowledge circuits with an SMT solver')).toContain('zk.arith.underconstrained');
    expect(top('Breaking SGX enclaves with a cache timing side channel and speculative execution', 1)).toEqual(['sec.hw.tee-side-channels']);
    expect(decode('A recipe for pancakes')).toEqual([]);
  });
  it('study path lists prerequisites first and skips read lessons', () => {
    const path = studyPath(['zk.poly.kzg'], new Set()).map((l) => l.id);
    for (const id of path) for (const p of prerequisitesOf(id)) expect(path.indexOf(p)).toBeLessThan(path.indexOf(id));
    expect(path.at(-1)).toBe('zk.poly.kzg');
    expect(studyPath(['zk.poly.kzg'], new Set(path))).toEqual([]);
  });
});
