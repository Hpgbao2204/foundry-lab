import { Link } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/db';
import { getLesson } from '../../engine/content';
import { redoQueue } from '../../engine/redo';
import { getExercise } from '../../engine/exercises';
import { MathText } from '../../widgets/MathText';
import { instantiate } from '../../generators';

const short = (title: string) => title.split(' — ')[0];

export function PracticeHubPage() {
  const data = useLiveQuery(async () => {
    const now = Date.now();
    const [due, total, redo, read] = await Promise.all([
      db.cards.where('due').belowOrEqual(now).count(),
      db.cards.count(),
      redoQueue(db, now),
      db.progress.where('status').equals('read').count(),
    ]);
    const nextDue = due === 0 ? (await db.cards.orderBy('due').first())?.due : undefined;
    return { due, total, redo, read, nextDue };
  }, []);
  if (!data) return null;

  const redoDue = data.redo.due
    .map((r) => {
      const hit = getExercise(r.exerciseId);
      return { r, hit, prompt: hit ? instantiate(hit.ex, hit.ex.prompt ? 0 : 1).prompt : '' };
    })
    .filter((x) => x.hit);

  return (
    <div className="max-w-read">
      <h1 className="font-sans text-3xl font-semibold tracking-tight">Practice</h1>
      <p className="mt-2 font-serif text-neutral-600 dark:text-neutral-400">
        Ôn lại những gì đã học. Flashcard đến hạn trước, rồi các bài từng phải xem hint hoặc lời giải.
      </p>

      <Section title="Flashcards" note={`${data.total} cards in total`}>
        {data.due > 0 ? (
          <p className="font-sans">
            <strong>{data.due}</strong> cards due. <Link to="/review" className="btn-accent ml-2 inline-block">Review now</Link>
          </p>
        ) : (
          <p className="font-sans text-sm text-neutral-500">
            Nothing due.
            {data.nextDue && <> Next card: {new Date(data.nextDue).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}.</>}
            {data.total === 0 && <> Cards appear when you press “Mark as read” at the end of a lesson.</>}
          </p>
        )}
      </Section>

      <Section title="Exercises to redo" note="needed hint 3+ or the solution → back after 3 days">
        {redoDue.length === 0 ? (
          <p className="font-sans text-sm text-neutral-500">
            Nothing to redo.
            {data.redo.upcoming.length > 0 && <> {data.redo.upcoming.length} exercise(s) come back in a few days.</>}
          </p>
        ) : (
          <ul className="space-y-2">
            {redoDue.map(({ r, hit, prompt }) => (
              <li key={r.exerciseId} className="flex items-baseline gap-3">
                <span className="font-mono text-xs text-neutral-500">{hit!.ex.level}</span>
                <Link to={`/practice/${r.exerciseId}`} className="font-serif hover:underline">
                  <MathText text={prompt} />
                </Link>
                <span className="font-sans text-xs text-neutral-500">{short(getLesson(hit!.lessonId)?.title ?? '')}</span>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="Weekly mix" note="10 exercises from every lesson you have read">
        {data.read > 0 ? (
          <Link to="/mixed" className="font-sans underline decoration-accent underline-offset-4">Open this week’s mix</Link>
        ) : (
          <p className="font-sans text-sm text-neutral-500">Read a lesson first.</p>
        )}
      </Section>

      <p className="mt-10 font-sans text-sm text-neutral-500">
        Problem sets for each chapter are in <Link to="/lessons" className="underline">Lessons</Link>.
      </p>
    </div>
  );
}

function Section({ title, note, children }: { title: string; note: string; children: React.ReactNode }) {
  return (
    <section className="mt-9">
      <div className="mb-2 flex flex-wrap items-baseline gap-x-3">
        <h2 className="font-sans text-lg font-semibold">{title}</h2>
        <span className="font-sans text-xs text-neutral-500">{note}</span>
      </div>
      {children}
    </section>
  );
}
