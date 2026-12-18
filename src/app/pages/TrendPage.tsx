import { useEffect, useState, type ComponentType } from 'react';
import { mdComponents } from '../../widgets/MdLink';
import { Link, useParams } from 'react-router-dom';
import { getLesson } from '../../engine/content';
import { loadTrend, needsUpdate, trends, type Trend } from '../../engine/trends';

export function TrendStatus({ t }: { t: Trend }) {
  return (
    <span className="font-sans text-xs text-neutral-500">
      Reviewed {t.lastReviewed}
      {!t.verified && ' · sources not checked'}
      {needsUpdate(t) && <span className="ml-2 rounded border border-accent px-1.5 text-accent">needs update</span>}
    </span>
  );
}

export function TrendPage() {
  const { id = '' } = useParams();
  const t = trends.find((x) => x.id === id);
  const [Content, setContent] = useState<ComponentType<{ components?: Record<string, unknown> }> | null>(null);

  useEffect(() => {
    let alive = true;
    setContent(null);
    void loadTrend(id).then((c) => alive && c && setContent(() => c));
    window.scrollTo(0, 0);
    return () => {
      alive = false;
    };
  }, [id]);

  if (!t) return <p>Trend <code>{id}</code> not found.</p>;

  return (
    <article className="max-w-read">
      <p className="label">AI trends</p>
      <h1 className="mt-1 font-sans text-3xl font-semibold leading-tight">{t.title}</h1>
      <p className="mt-2"><TrendStatus t={t} /></p>
      <div className="prose prose-neutral mt-6 max-w-none font-serif prose-headings:font-sans prose-h2:text-lg prose-code:before:content-none prose-code:after:content-none dark:prose-invert prose-pre:bg-neutral-900 prose-pre:text-neutral-200">
        {Content ? <Content components={mdComponents} /> : <p className="text-neutral-500">Loading…</p>}
      </div>

      <h2 className="mt-10 font-sans text-lg font-semibold">Read next</h2>
      <ul className="mt-3 space-y-2 font-serif">
        {t.sources.map(([title, arxiv]) => (
          <li key={arxiv}>
            <a className="underline" href={`https://arxiv.org/abs/${arxiv}`} target="_blank" rel="noreferrer">{title}</a>{' '}
            <span className="font-sans text-xs text-neutral-500">arXiv {arxiv}</span>
          </li>
        ))}
      </ul>
      <h2 className="mt-8 font-sans text-lg font-semibold">Background lessons</h2>
      <ul className="mt-3 space-y-1.5 font-serif">
        {t.lessons.map((l) => (
          <li key={l}><Link className="hover:underline" to={`/lesson/${l}`}>{getLesson(l)?.title ?? l}</Link></li>
        ))}
      </ul>
      <p className="mt-10 font-sans text-sm"><Link className="underline" to="/catalog">← Catalog</Link></p>
    </article>
  );
}
