#!/usr/bin/env node
/** `npm run check-code` — runs every reference solution: Rust katas with cargo, Python exercises with local python + numpy. */
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { findToolchain, kataNames, runKata } from '../server/rust-runner.mjs';

let bad = 0;
const report = (ok, name, extra = '') => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : '\n' + extra}`); };

console.log(`rust toolchain: ${await findToolchain()}`);
for (const k of process.argv.includes("--python") ? [] : kataNames()) {
  const r = await runKata(k, readFileSync(`rust-katas/${k}/solution.rs`, 'utf8'));
  report(r.ok, `rust/${k} solution (${r.tests.length} tests)`, r.output);
  const s = await runKata(k, readFileSync(`rust-katas/${k}/src/lib.rs`, 'utf8'));
  report(!s.ok && s.tests.length > 0, `rust/${k} starter compiles and fails`, s.output);
}

const RUN = readFileSync('src/runners/harness.py', 'utf8');
const dir = mkdtempSync(join(tmpdir(), 'forge-py-'));
for (const track of readdirSync('content/exercises'))
  for (const f of readdirSync(`content/exercises/${track}`))
    for (const ex of JSON.parse(readFileSync(`content/exercises/${track}/${f}`, 'utf8'))) {
      if (ex.type !== 'code-python') continue;
      const py = (code) => {
        writeFileSync(join(dir, 'run.py'), `import json\n${RUN}\nprint(json.dumps(run(${JSON.stringify(code)}, ${JSON.stringify(ex.tests)})))\n`);
        return JSON.parse(execFileSync('python', [join(dir, 'run.py')], { encoding: 'utf8' }));
      };
      const sol = ex.solution.match(/```python\n([\s\S]*?)```/)?.[1] ?? '';
      const r = py(sol);
      report(r.ok, `python/${ex.id} (${r.tests.length} tests)`, JSON.stringify(r));
      report(!py(ex.starter).ok, `python/${ex.id} starter fails`);
    }
process.exit(bad ? 1 : 0);
