import { useEffect, useRef, useState } from 'react';
import type { CodePythonExercise, CodeRustExercise } from '../exercises/types';
import { runCode, type RunResult } from '../runners';
import { kataStarter, kataTests } from '../runners/katas';

type CodeEx = CodePythonExercise | CodeRustExercise;

export const draftKey = (id: string) => `forge-lab:code:${id}`;

/** CodeMirror is loaded on first use, so lessons without code stay light. */
function Editor({ initial, lang, onChange, onRun }: { initial: string; lang: 'python' | 'rust'; onChange: (s: string) => void; onRun: () => void }) {
  const host = useRef<HTMLDivElement>(null);
  const cb = useRef({ onChange, onRun });
  cb.current = { onChange, onRun };

  useEffect(() => {
    let view: { destroy(): void } | undefined;
    let gone = false;
    void import('../runners/editor').then(({ createEditor }) => {
      if (gone || !host.current) return;
      view = createEditor(host.current, initial, lang, (s) => cb.current.onChange(s), () => cb.current.onRun());
    });
    return () => {
      gone = true;
      view?.destroy();
    };
  }, [initial, lang]);

  return <div ref={host} className="min-h-32 overflow-hidden rounded-md border border-neutral-300 text-sm dark:border-neutral-700" />;
}

export function CodeExercise({ ex, onResult }: { ex: CodeEx; onResult: (passed: boolean) => void }) {
  const rust = ex.type === 'code-rust';
  const starter = rust ? kataStarter(ex.kata) : ex.starter;
  const [initial, setInitial] = useState(() => localStorage.getItem(draftKey(ex.id)) ?? starter);
  const code = useRef(initial);
  const [status, setStatus] = useState<'idle' | 'running'>('idle');
  const [note, setNote] = useState('');
  const [result, setResult] = useState<RunResult | null>(null);

  const run = async () => {
    if (status === 'running') return;
    setStatus('running');
    setResult(null);
    try {
      const r = await runCode(ex, code.current, setNote);
      setResult(r);
      // a missing runner says nothing about the learner's code, so it is not an attempt
      if (!r.unavailable) onResult(r.ok);
    } finally {
      setStatus('idle');
      setNote('');
    }
  };

  const reset = () => {
    if (!window.confirm('Throw away your code and go back to the starter?')) return;
    localStorage.removeItem(draftKey(ex.id));
    code.current = starter;
    setInitial('');
    setTimeout(() => setInitial(starter));
    setResult(null);
  };

  return (
    <div className="space-y-3" onKeyDown={(e) => e.stopPropagation()}>
      <Editor
        initial={initial}
        lang={rust ? 'rust' : 'python'}
        onChange={(s) => {
          code.current = s;
          localStorage.setItem(draftKey(ex.id), s);
        }}
        onRun={() => void run()}
      />
      <div className="flex flex-wrap items-center gap-2">
        <button className="btn-accent" onClick={() => void run()} disabled={status === 'running'}>
          {status === 'running' ? 'Running…' : 'Run tests'} <kbd className="ml-1 border-white/40 dark:border-neutral-900/40">Ctrl+Enter</kbd>
        </button>
        <button className="btn" onClick={reset}>Reset code</button>
        {note && <span className="text-sm text-neutral-500">{note}</span>}
      </div>

      {result && (
        <div className="rounded-md border border-neutral-200 px-4 py-3 text-sm dark:border-neutral-800" role="status">
          {result.error && <p className="whitespace-pre-wrap font-mono text-rose-700 dark:text-rose-400">{result.error}</p>}
          <ul className="space-y-1">
            {result.tests.map((t) => (
              <li key={t.name}>
                <span className={t.ok ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}>{t.ok ? '✓' : '✗'}</span>{' '}
                <span className="font-mono">{t.name}</span>
                {t.detail && <pre className="ml-5 mt-1 whitespace-pre-wrap text-xs text-neutral-600 dark:text-neutral-400">{t.detail}</pre>}
              </li>
            ))}
          </ul>
          {result.output.trim() && (
            <details className="mt-2" open={!result.ok && result.tests.length === 0}>
              <summary className="cursor-pointer text-xs text-neutral-500">Output</summary>
              <pre className="mt-1 max-h-80 overflow-auto whitespace-pre-wrap text-xs">{result.output}</pre>
            </details>
          )}
        </div>
      )}

      <details>
        <summary className="cursor-pointer text-xs text-neutral-500">Show the tests</summary>
        <pre className="mt-1 max-h-80 overflow-auto rounded-md bg-neutral-100 p-3 text-xs dark:bg-neutral-900">{rust ? kataTests(ex.kata) : ex.tests}</pre>
      </details>
    </div>
  );
}
