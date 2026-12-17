// @vitest-environment node
import { describe, expect, it } from 'vitest';
import type { IncomingMessage } from 'node:http';
import { isTrusted, parseTests, runKata } from '../server/rust-runner.mjs';

const req = (headers: Record<string, string>) => ({ headers }) as unknown as IncomingMessage;
const good = { host: 'localhost:5173', origin: 'http://localhost:5173', 'content-type': 'application/json' };

describe('rust runner', () => {
  it('accepts only same-origin JSON on a loopback host', () => {
    expect(isTrusted(req(good))).toBe(true);
    expect(isTrusted(req({ ...good, origin: 'http://evil.example' }))).toBe(false);
    expect(isTrusted(req({ ...good, origin: 'http://localhost:9999' }))).toBe(false);
    expect(isTrusted(req({ host: good.host, 'content-type': good['content-type'] }))).toBe(false);
    expect(isTrusted(req({ ...good, host: 'evil.example', origin: 'http://evil.example' }))).toBe(false); // DNS rebinding
    expect(isTrusted(req({ ...good, 'content-type': 'text/plain' }))).toBe(false);
  });
  it('parses cargo output', () => {
    const out = 'test a ... ok\ntest b ... FAILED\n\nfailures:\n\n---- b stdout ----\n\nthread panicked at x\nleft: 1\nnote: run with\n';
    expect(parseTests(out)).toEqual([
      { name: 'a', ok: true, detail: undefined },
      { name: 'b', ok: false, detail: 'thread panicked at x\nleft: 1' },
    ]);
  });
  it('refuses unknown katas (no path tricks)', async () => {
    expect((await runKata('../support', '')).error).toMatch(/Unknown kata/);
  });
});
