import type { CodePythonExercise, CodeRustExercise } from '../exercises/types';
import { runPython } from './python';

export interface RunResult {
  ok: boolean;
  tests: { name: string; ok: boolean; detail?: string }[];
  output: string;
  error?: string;
  /** The runner itself is missing or unreachable; nothing was tested. */
  unavailable?: boolean;
}

const unavailable = (error: string): RunResult => ({ ok: false, tests: [], output: '', error, unavailable: true });

async function runRust(kata: string, code: string): Promise<RunResult> {
  let res: Response;
  try {
    res = await fetch('/api/rust/run', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kata, code }) });
  } catch {
    return unavailable('The local runner is not reachable. Start the app with `npm run dev`.');
  }
  if (!res.ok || !res.headers.get('content-type')?.includes('json')) return unavailable('Rust katas need the local server. Start the app with `npm run dev`.');
  const r = (await res.json()) as RunResult;
  if (r.error === 'no-toolchain') {
    return unavailable('No working Rust toolchain found. Install it from https://rustup.rs (on Windows you also need the C++ Build Tools, or Rust inside WSL), then run again.');
  }
  return r;
}

export async function runCode(ex: CodePythonExercise | CodeRustExercise, code: string, onNote: (s: string) => void): Promise<RunResult> {
  if (ex.type === 'code-rust') {
    onNote('Compiling… the first run takes longer.');
    return runRust(ex.kata, code);
  }
  return runPython(code, ex.tests, onNote);
}
