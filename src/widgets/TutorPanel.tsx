import { useEffect, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { askTutor, getKey } from '../tutor/client';
import { userTurn, type Situation, type TutorAction } from '../tutor/prompt';
import { MathText } from './MathText';

type History = Parameters<typeof askTutor>[0];

const LABEL: Record<Exclude<TutorAction, 'ask'>, string> = { simpler: 'Explain more simply', example: 'Another example', 'grade-proof': 'Check my proof' };

/** Hidden unless the learner saved an API key in Settings. */
export function TutorPanel({ situation }: { situation: () => Situation }) {
  const enabled = useLiveQuery(async () => Boolean(await getKey()), [], false);
  const [open, setOpen] = useState(false);
  const [log, setLog] = useState<{ q: string; a: string }[]>([]);
  const [question, setQuestion] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const history = useRef<History>([]);
  const abort = useRef<AbortController>();
  useEffect(() => () => abort.current?.abort(), []);

  if (!enabled) return null;
  if (!open) return <button className="mt-4 text-sm text-neutral-500 underline" onClick={() => setOpen(true)}>Ask the tutor</button>;

  const s = situation();
  const send = async (action: TutorAction) => {
    if (busy || (action === 'ask' && !question.trim())) return;
    const before = log;
    const q = action === 'ask' ? question.trim() : LABEL[action];
    const ctl = (abort.current = new AbortController());
    setBusy(true);
    setError('');
    setLog([...before, { q, a: '' }]);
    try {
      history.current = await askTutor(history.current, userTurn(situation(), action, q), (a) => setLog([...before, { q, a }]), ctl.signal);
      if (action === 'ask') setQuestion('');
    } catch (e) {
      if (!ctl.signal.aborted) setError((e as Error).message);
      setLog(before); // a failed turn is not part of the conversation
    } finally {
      setBusy(false);
    }
  };

  const proofReady = s.response.type === 'proof-write' && s.response.text.trim().length >= 20;

  return (
    <section aria-label="AI tutor" className="mt-4 space-y-3 rounded-md border border-neutral-200 px-4 py-3 text-sm dark:border-neutral-800" onKeyDown={(e) => e.stopPropagation()}>
      <div className="label">AI tutor</div>
      {log.map((m, i) => (
        <div key={i}>
          <p className="text-neutral-500">{m.q}</p>
          {m.a ? <MathText block text={m.a} className="mt-1 whitespace-pre-wrap font-serif text-base leading-relaxed" /> : <p>Thinking…</p>}
        </div>
      ))}
      {error && <p role="alert" className="text-rose-700 dark:text-rose-400">{error}</p>}
      <div className="flex flex-wrap gap-2">
        {s.exercise.type === 'proof-write' && <button className="btn" disabled={busy || !proofReady} onClick={() => void send('grade-proof')}>{LABEL['grade-proof']}</button>}
        <button className="btn" disabled={busy} onClick={() => void send('simpler')}>{LABEL.simpler}</button>
        <button className="btn" disabled={busy} onClick={() => void send('example')}>{LABEL.example}</button>
        {busy && <button className="btn" onClick={() => abort.current?.abort()}>Stop</button>}
      </div>
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); void send('ask'); }}>
        <input className="field min-w-0 flex-1" aria-label="Question for the tutor" placeholder="Ask a question…" value={question} onChange={(e) => setQuestion(e.target.value)} />
        <button className="btn" disabled={busy || !question.trim()}>Send</button>
      </form>
    </section>
  );
}
