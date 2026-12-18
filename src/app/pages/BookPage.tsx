import { useEffect, useState, type ComponentType } from 'react';
import { mdComponents } from '../../widgets/MdLink';
import { Link, useParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { BOOK_CHECKED, chapters, loadChapter, parts } from '../../engine/book';
import { bookProgress, markChapterOpened } from '../../engine/bookProgress';

const prose =
  'prose prose-neutral max-w-none font-serif prose-headings:font-sans prose-h2:mt-10 prose-h2:text-xl prose-h3:text-base prose-code:before:content-none prose-code:after:content-none dark:prose-invert prose-pre:bg-neutral-900 prose-pre:text-neutral-200 prose-table:text-sm';

export function BookIndexPage() {
  const progress = useLiveQuery(bookProgress, []);
  let n = 0;
  return (
    <article className="max-w-read">
      <h1 className="font-sans text-3xl font-semibold tracking-tight">The Book</h1>
      <p className="mt-2 font-serif text-neutral-600 dark:text-neutral-400">
        Các chuẩn mật mã và blockchain, đọc từ bản đặc tả gốc: định nghĩa, công thức, và vì sao chúng được thiết kế như vậy.
      </p>
      <p className="mt-1 font-sans text-xs text-neutral-500">Checked against the sources on {BOOK_CHECKED}.</p>
      {parts.map((p, i) => (
        <section key={p.part} className="mt-8">
          <h2 className="label mb-2">Part {i + 1} · {p.part}</h2>
          <ol className="space-y-1.5 font-serif text-lg">
            {p.chapters.map((c) => (
              <li key={c.id}>
                <span className="mr-2 inline-block w-5 font-mono text-xs text-neutral-500">{++n}</span>
                <Link to={`/book/${c.id}`} className="hover:underline">{c.title}</Link>
                {progress?.read.has(c.id) && <span className="ml-2 font-sans text-sm text-accent" aria-label="opened">✓</span>}
              </li>
            ))}
          </ol>
        </section>
      ))}
    </article>
  );
}

export function ChapterPage() {
  const { id = '' } = useParams();
  const i = chapters.findIndex((c) => c.id === id);
  const c = chapters[i];
  const [Content, setContent] = useState<ComponentType<{ components?: Record<string, unknown> }> | null>(null);

  useEffect(() => {
    let alive = true;
    setContent(null);
    if (chapters.some((x) => x.id === id)) void markChapterOpened(id);
    void loadChapter(id).then((m) => alive && m && setContent(() => m));
    window.scrollTo(0, 0);
    return () => {
      alive = false;
    };
  }, [id]);

  if (!c) return <p>Chapter <code>{id}</code> not found.</p>;
  const prev = chapters[i - 1];
  const next = chapters[i + 1];
  const part = parts.find((p) => p.chapters.includes(c))!;

  return (
    <article className="max-w-read">
      <p className="label"><Link to="/book" className="hover:underline">The Book</Link> · {part.part}</p>
      <h1 className="mt-1 font-sans text-3xl font-semibold leading-tight">{i + 1}. {c.title}</h1>
      <div className={`${prose} mt-6`}>{Content ? <Content components={mdComponents} /> : <p className="text-neutral-500">Loading…</p>}</div>

      <h2 className="mt-10 font-sans text-lg font-semibold">Sources</h2>
      <ul className="mt-2 space-y-1 font-serif">
        {c.sources.map(([t, url]) => (
          <li key={url}><a className="underline" href={url} target="_blank" rel="noreferrer">{t}</a></li>
        ))}
      </ul>
      <nav className="mt-10 flex justify-between gap-4 font-sans text-sm">
        {prev ? <Link className="underline" to={`/book/${prev.id}`}>← {prev.title}</Link> : <span />}
        {next ? <Link className="text-right underline" to={`/book/${next.id}`}>{next.title} →</Link> : <Link className="underline" to="/book">Contents</Link>}
      </nav>
    </article>
  );
}
