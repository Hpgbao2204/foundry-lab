import type { RunResult } from './index';

const TIMEOUT_MS = 20_000;
let worker: Worker | undefined;
let nextId = 1;

type Msg = { id: number; ready?: true; result?: RunResult; failed?: string };

/** Runs Python in a Web Worker (Pyodide + numpy), so an endless loop can be stopped and the page never freezes. */
export function runPython(code: string, tests: string, onNote: (s: string) => void): Promise<RunResult> {
  worker ??= new Worker(new URL('./python.worker.ts', import.meta.url), { type: 'module' });
  const w = worker;
  const id = nextId++;
  onNote('Loading Python… the first time downloads about 10 MB.');
  return new Promise((resolve) => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const finish = (r: RunResult, kill = false) => {
      clearTimeout(timer);
      w.removeEventListener('message', onMessage);
      w.removeEventListener('error', onError);
      if (kill) {
        w.terminate();
        if (worker === w) worker = undefined;
      }
      resolve(r);
    };
    const onError = () => finish({ ok: false, tests: [], output: '', error: 'Python could not start.', unavailable: true }, true);
    const onMessage = (e: MessageEvent<Msg>) => {
      if (e.data.id !== id) return;
      if (e.data.ready) {
        onNote('Running tests…');
        timer = setTimeout(
          () => finish({ ok: false, tests: [], output: '', error: 'Stopped after 20 seconds. Is there an endless loop?' }, true),
          TIMEOUT_MS,
        );
      } else if (e.data.failed) {
        finish({ ok: false, tests: [], output: '', error: `Python could not load. The first run needs internet access.\n${e.data.failed}`, unavailable: true }, true);
      } else if (e.data.result) finish(e.data.result);
    };
    w.addEventListener('message', onMessage);
    w.addEventListener('error', onError);
    w.postMessage({ id, code, tests });
  });
}
