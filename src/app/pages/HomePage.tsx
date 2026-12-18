import { Link } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/db';
import { nextLesson, getLesson, orderedLessonIds, tracks } from '../../engine/content';
import { redoQueue } from '../../engine/redo';
import { bookProgress } from '../../engine/bookProgress';
import { chapters, parts } from '../../engine/book';

export function HomePage() {
  const data = useLiveQuery(async () => {
    const now = Date.now();
    const [due, progress, redo, book] = await Promise.all([
      db.cards.where('due').belowOrEqual(now).count(),
      db.progress.toArray(),
      redoQueue(db, now),
      bookProgress(),
    ]);
    return { due, progress, redo: redo.due.length, book };
  }, []);
  if (!data) return null;

  const read = new Set(data.progress.filter((p) => p.status === 'read').map((p) => p.lessonId));
  const lastOpened = data.progress
    .filter((p) => p.status === 'opened')
    .sort((a, b) => b.openedAt - a.openedAt)
    .map((p) => getLesson(p.lessonId))
    .find((l) => l !== undefined);
  const lesson = lastOpened ?? nextLesson(read);
  const lastIdx = chapters.findIndex((c) => c.id === data.book.last);
  const chapter = chapters[Math.max(lastIdx, 0)]!;
  const chaptersRead = chapters.filter((c) => data.book.read.has(c.id)).length;
  const practice = data.due + data.redo;
  const lessonTracks = tracks.filter((t) => t.id !== 'trends' && t.chapters.length > 0);

  return (
    <div className="max-w-read">
      <h2 className="label mb-3">Continue</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <Card to={`/book/${chapter.id}`} kicker={lastIdx >= 0 ? 'Book · continue reading' : 'Book · start here'} title={`${chapters.indexOf(chapter) + 1}. ${chapter.title}`} />
        {lesson && (
          <Card
            to={`/lesson/${lesson.id}`}
            kicker={lastOpened ? 'Lessons · in progress' : 'Lessons · next'}
            title={lesson.title.split(' — ')[0] ?? lesson.title}
            meta={`~${lesson.minutes} min`}
          />
        )}
      </div>

      <h2 className="label mb-3 mt-10">Practice today</h2>
      {practice > 0 ? (
        <Link to="/practice" className="flex items-center justify-between gap-4 rounded-lg border border-accent/40 bg-accent/5 px-4 py-3 hover:border-accent">
          <span className="font-sans">
            {data.due > 0 && <><strong>{data.due}</strong> flashcards</>}
            {data.due > 0 && data.redo > 0 && ' · '}
            {data.redo > 0 && <><strong>{data.redo}</strong> exercises to redo</>}
          </span>
          <span className="btn-accent">Start</span>
        </Link>
      ) : (
        <p className="font-sans text-sm text-neutral-500">
          All caught up. <Link to="/practice" className="underline">Practice</Link> has the weekly mix if you want more.
        </p>
      )}

      <h2 className="label mb-3 mt-10">Library</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <Shelf
          to="/book"
          title="Book"
          blurb="Lý thuyết và công thức của các chuẩn mật mã, credential và Ethereum."
          stat={`${chaptersRead}/${chapters.length} chapters opened`}
          items={parts.map((p) => p.part)}
        />
        <Shelf
          to="/lessons"
          title="Lessons"
          blurb="Bài học ngắn có bài tập, hint và flashcard."
          stat={`${read.size}/${orderedLessonIds().length} lessons read`}
          items={lessonTracks.map((t) => t.title)}
        />
      </div>
    </div>
  );
}

function Card({ to, kicker, title, meta }: { to: string; kicker: string; title: string; meta?: string }) {
  return (
    <Link to={to} className="block rounded-lg border border-neutral-200 px-4 py-3 hover:border-accent dark:border-neutral-800">
      <div className="label">{kicker}</div>
      <div className="mt-1 font-serif text-lg leading-snug">{title}</div>
      {meta && <div className="mt-1 font-sans text-xs text-neutral-500">{meta}</div>}
    </Link>
  );
}

function Shelf({ to, title, blurb, stat, items }: { to: string; title: string; blurb: string; stat: string; items: string[] }) {
  return (
    <Link to={to} className="block rounded-lg border border-neutral-200 px-4 py-4 hover:border-accent dark:border-neutral-800">
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-sans text-lg font-semibold">{title}</span>
        <span className="font-sans text-xs text-neutral-500">{stat}</span>
      </div>
      <p className="mt-1 font-serif text-sm text-neutral-600 dark:text-neutral-400">{blurb}</p>
      <ul className="mt-3 space-y-0.5 font-sans text-xs text-neutral-500">
        {items.map((x) => <li key={x}>{x}</li>)}
      </ul>
    </Link>
  );
}
