/// <reference lib="webworker" />
import harness from './harness.py?raw';

const BASE = 'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/';

interface Pyodide {
  loadPackage(p: string): Promise<unknown>;
  runPython(code: string, opts?: { globals?: unknown }): unknown;
  globals: { get(k: string): (code: string, tests: string) => string };
}

let booting: Promise<Pyodide> | undefined;

async function boot(): Promise<Pyodide> {
  const { loadPyodide } = (await import(/* @vite-ignore */ `${BASE}pyodide.mjs`)) as { loadPyodide(o: { indexURL: string }): Promise<Pyodide> };
  const py = await loadPyodide({ indexURL: BASE });
  await py.loadPackage('numpy');
  py.runPython(`${harness}\nimport json\ndef run_json(code, tests):\n    return json.dumps(run(code, tests))\n`);
  return py;
}

self.onmessage = async (e: MessageEvent<{ id: number; code: string; tests: string }>) => {
  const { id, code, tests } = e.data;
  try {
    const py = await (booting ??= boot());
    self.postMessage({ id, ready: true });
    self.postMessage({ id, result: JSON.parse(py.globals.get('run_json')(code, tests)) });
  } catch (err) {
    booting = undefined;
    self.postMessage({ id, failed: String(err) });
  }
};
