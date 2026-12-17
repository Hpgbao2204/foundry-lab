// @ts-check
/**
 * Runs a Rust kata: copies rust-katas/ to a temp folder, writes the learner's code, runs `cargo test`.
 * Used by the Vite dev server (POST /api/rust/run) and by scripts/check-code.mjs.
 *
 * It compiles and runs code, so the HTTP handler accepts only same-origin JSON requests on a loopback
 * host. A web page on another origin must not be able to reach it (CSRF, DNS rebinding).
 */
import { spawn } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const KATAS = resolve('rust-katas');
const WORK = join(tmpdir(), 'forge-lab-rust');
const TIMEOUT_S = 120;
const MAX_CODE = 200_000;

/** @param {string} cmd @param {string[]} args @param {{cwd?: string, timeoutMs?: number}} [opts] @returns {Promise<{code: number|null, out: string}>} */
function run(cmd, args, opts = {}) {
  return new Promise((done) => {
    let out = '';
    const p = spawn(cmd, args, { cwd: opts.cwd, windowsHide: true });
    const timer = setTimeout(() => p.kill('SIGKILL'), opts.timeoutMs ?? 20_000);
    const add = (/** @type {Buffer} */ b) => { if (out.length < 400_000) out += b.toString('utf8'); };
    p.stdout.on('data', add);
    p.stderr.on('data', add);
    p.on('error', (e) => { clearTimeout(timer); done({ code: null, out: String(e) }); });
    p.on('close', (code) => { clearTimeout(timer); done({ code, out }); });
  });
}

/** @type {Promise<'native'|'wsl'|null> | undefined} */
let toolchain;

/** Native cargo if it can link a program, otherwise cargo inside WSL. Override with FORGE_RUST=native|wsl. */
export function findToolchain() {
  return (toolchain ??= (async () => {
    const forced = process.env.FORGE_RUST;
    if (forced === 'native' || forced === 'wsl') return forced;
    const probe = join(WORK, 'probe');
    mkdirSync(probe, { recursive: true });
    writeFileSync(join(probe, 'main.rs'), 'fn main() {}');
    if ((await run('rustc', ['main.rs', '-o', 'probe.exe'], { cwd: probe })).code === 0) return 'native';
    if (process.platform === 'win32' && (await run('wsl', ['-e', 'bash', '-lc', 'cargo --version'])).code === 0) return 'wsl';
    toolchain = undefined; // look again next time, the user may install it meanwhile
    return null;
  })());
}

export function kataNames() {
  return readdirSync(KATAS, { withFileTypes: true }).filter((d) => d.isDirectory() && existsSync(join(KATAS, d.name, 'tests', 'kata.rs'))).map((d) => d.name);
}

/** @param {string} out */
export function parseTests(out) {
  return [...out.matchAll(/^test (\S+) \.\.\. (ok|FAILED)/gm)].map((m) => ({
    name: m[1],
    ok: m[2] === 'ok',
    detail: m[2] === 'ok' ? undefined : out.match(new RegExp(`---- ${m[1]} stdout ----\\r?\\n([\\s\\S]*?)(?=\\r?\\n\\r?\\n|\\r?\\nnote:)`))?.[1]?.trim(),
  }));
}

/** @type {Promise<unknown>} */
let queue = Promise.resolve();

/**
 * @param {string} kata
 * @param {string} code
 * @returns {Promise<{ok: boolean, tests: {name: string, ok: boolean, detail?: string}[], output: string, error?: string}>}
 */
export function runKata(kata, code) {
  const job = queue.then(() => runNow(kata, code));
  queue = job.catch(() => {});
  return job;
}

/** @param {string} kata @param {string} code */
async function runNow(kata, code) {
  const fail = (/** @type {string} */ error, output = '') => ({ ok: false, tests: [], output, error });
  if (!kataNames().includes(kata)) return fail(`Unknown kata "${kata}".`);
  const tool = await findToolchain();
  if (!tool) return fail('no-toolchain');

  const dir = join(WORK, 'katas');
  cpSync(KATAS, dir, { recursive: true, filter: (p) => !/[\\/]target$/.test(p) && !p.endsWith('solution.rs') });
  writeFileSync(join(dir, kata, 'src', 'lib.rs'), code);

  const args = ['test', '-p', `kata_${kata}`, '--color', 'never'];
  let r;
  if (tool === 'native') r = await run('cargo', args, { cwd: dir, timeoutMs: TIMEOUT_S * 1000 });
  else {
    const wslDir = dir.replace(/\\/g, '/').replace(/^([A-Za-z]):/, (_, d) => `/mnt/${d.toLowerCase()}`);
    // the path travels as an argument, never inside the script text
    const script = `cd "$1" && shift && CARGO_TARGET_DIR="$HOME/.cache/forge-lab-target" timeout -k 2 ${TIMEOUT_S} cargo "$@"`;
    r = await run('wsl', ['-e', 'bash', '-lc', script, 'forge', wslDir, ...args], { timeoutMs: (TIMEOUT_S + 15) * 1000 });
  }
  const tests = parseTests(r.out);
  if (r.code === 0 && tests.length > 0) return { ok: tests.every((t) => t.ok), tests, output: r.out };
  if (r.code === 124 || r.code === 137 || r.code === null) return { ...fail('Stopped: it took too long. Is there an endless loop?', r.out), tests };
  return { ok: false, tests, output: r.out, error: tests.length ? undefined : 'It does not compile yet.' };
}

/** @param {import('node:http').IncomingMessage} req */
export function isTrusted(req) {
  const host = req.headers.host ?? '';
  return (
    /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) &&
    req.headers.origin === `http://${host}` &&
    (req.headers['content-type'] ?? '').startsWith('application/json')
  );
}

/** Connect-style handler for /api/rust/*. @param {import('node:http').IncomingMessage} req @param {import('node:http').ServerResponse} res */
export async function handle(req, res) {
  const send = (/** @type {number} */ status, /** @type {unknown} */ body) => {
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(body));
  };
  if (req.method !== 'POST' || (req.url ?? '').split('?')[0] !== '/run') return send(404, { error: 'not found' });
  if (!isTrusted(req)) return send(403, { error: 'forbidden' });
  let body = '';
  for await (const chunk of req) {
    body += chunk;
    if (body.length > MAX_CODE) return send(413, { error: 'too large' });
  }
  try {
    const { kata, code } = JSON.parse(body);
    if (typeof kata !== 'string' || typeof code !== 'string') return send(400, { error: 'bad request' });
    send(200, await runKata(kata, code));
  } catch (e) {
    send(500, { error: String(e) });
  }
}
