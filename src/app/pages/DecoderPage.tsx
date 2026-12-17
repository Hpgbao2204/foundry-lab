import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/db';
import { decode, studyPath } from '../../engine/decoder';

const TOP = 6;

export function DecoderPage() {
  const [text, setText] = useState('');
  const progress = useLiveQuery(() => db.progress.toArray(), [], []);
  const read = useMemo(() => new Set(progress.filter((p) => p.status === 'read').map((p) => p.lessonId)), [progress]);
  const matches = useMemo(() => decode(text), [text]);
  const main = matches.slice(0, TOP);
  const path = useMemo(() => studyPath(main.map((m) => m.lesson.id), read), [main, read]);
  const minutes = path.reduce((s, l) => s + l.minutes, 0);

  return (
    <div className="max-w-read">
      <h1 className="mb-2 font-sans text-3xl font-semibold tracking-tight">Paper Decoder</h1>
      <p className="mb-5 font-sans text-sm text-neutral-500">
        Paste a title or an abstract. The app looks for keywords it knows and lists the lessons to study first. It works offline and only matches words — it does not summarize the paper.
      </p>
      <textarea
        aria-label="Title or abstract"
        className="field h-48 w-full font-serif"
        placeholder="Paste a title or an abstract here…"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />

      {text.trim() !== '' && matches.length === 0 && (
        <p className="mt-6 font-serif text-neutral-500">No known keyword found. Try pasting the full abstract in English.</p>
      )}

      {main.length > 0 && (
        <>
          <h2 className="mt-8 font-sans text-lg font-semibold">What this paper touches</h2>
          <ul className="mt-3 space-y-3">
            {main.map((m) => (
              <li key={m.lesson.id}>
                <Link to={`/lesson/${m.lesson.id}`} className="font-serif hover:underline">
                  {read.has(m.lesson.id) && <span className="mr-1 text-accent">✓</span>}
                  {m.lesson.title}
                </Link>
                <div className="font-sans text-xs text-neutral-500">found: {m.hits.join(', ')}</div>
              </li>
            ))}
          </ul>
          {matches.length > TOP && (
            <p className="mt-3 font-sans text-xs text-neutral-500">Weaker matches: {matches.slice(TOP, TOP + 6).map((m) => m.lesson.title).join(' · ')}</p>
          )}

          <h2 className="mt-8 font-sans text-lg font-semibold">Study path</h2>
          {path.length === 0 ? (
            <p className="mt-2 font-serif">You have read everything needed. Open the paper.</p>
          ) : (
            <>
              <p className="mt-1 font-sans text-sm text-neutral-500">
                {path.length} unread lessons including prerequisites, about {minutes} minutes of reading.
              </p>
              <ol className="mt-3 list-decimal space-y-1 pl-6 font-serif">
                {path.map((l) => (
                  <li key={l.id}>
                    <Link to={`/lesson/${l.id}`} className="hover:underline">{l.title}</Link>
                  </li>
                ))}
              </ol>
            </>
          )}

          <h2 className="mt-8 font-sans text-lg font-semibold">Reading notes template</h2>
          <pre className="mt-2 whitespace-pre-wrap rounded-md border border-neutral-200 p-4 font-mono text-sm dark:border-neutral-800">
            {'Problem:\nThreat model:\nKey idea:\nEvaluation:\nWeakness:'}
          </pre>
        </>
      )}
    </div>
  );
}
