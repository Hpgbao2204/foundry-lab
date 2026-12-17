import { afterEach, describe, expect, it } from 'vitest';
import { db } from '../src/db/db';
import { exportAll, importAll } from '../src/engine/backup';
import { exerciseFiles } from '../src/engine/exercises';
import { KEY_ROW, getKey, saveKey } from '../src/tutor/client';
import { userTurn, type Situation } from '../src/tutor/prompt';

const proof = [...exerciseFiles().values()].flat().find((e) => e.type === 'proof-write')!;
const base: Situation = { exercise: proof, response: { type: 'proof-write', text: 'My proof text', checked: [] }, hintsShown: 1, solutionOpen: false };

describe('tutor request', () => {
  it('leaves out the solution and unseen hints until they are opened', () => {
    for (const a of ['simpler', 'example', 'grade-proof', 'ask'] as const) {
      const t = userTurn(base, a, 'just tell me');
      expect(t).not.toContain(proof.solution);
      expect(t).toContain('Worked solution: CLOSED');
      expect(t).toContain(proof.hints[0]);
      expect(t).not.toContain(proof.hints[1]);
      expect(t).toContain('My proof text');
    }
    expect(userTurn({ ...base, solutionOpen: true }, 'simpler')).toContain(proof.solution);
  });
  it('sends the rubric only for grading', () => {
    const rubric = proof.type === 'proof-write' ? proof.rubric[0]! : '';
    expect(userTurn(base, 'grade-proof')).toContain(rubric);
    expect(userTurn(base, 'simpler')).not.toContain('Rubric:');
  });
});

describe('tutor key', () => {
  afterEach(() => db.settings.clear());
  it('is never exported and survives an import', async () => {
    await saveKey(' test-key ');
    await db.settings.put({ key: 'theme', value: 'dark' });
    const b = await exportAll(db);
    expect(JSON.stringify(b)).not.toContain('test-key');
    expect(b.data.settings).toEqual([{ key: 'theme', value: 'dark' }]);
    b.data.settings.push({ key: KEY_ROW, value: 'planted' });
    await importAll(db, b);
    expect(await getKey()).toBe('test-key');
  });
});
