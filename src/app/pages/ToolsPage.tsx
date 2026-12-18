import { Link } from 'react-router-dom';
import { trends } from '../../engine/trends';
import { TrendStatus } from './TrendPage';

const tools = [
  ['/glossary', 'Glossary', 'Mọi thuật ngữ tiếng Anh kèm giải thích tiếng Việt.'],
  ['/notes', 'Notes', 'Ghi chú theo từng bài, xuất ra Markdown được.'],
  ['/decoder', 'Paper decoder', 'Dán abstract của một paper, xem cần học bài nào trước.'],
] as const;

export function ToolsPage() {
  return (
    <div className="max-w-read">
      <h1 className="font-sans text-3xl font-semibold tracking-tight">Tools</h1>
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {tools.map(([to, title, blurb]) => (
          <Link key={to} to={to} className="block rounded-lg border border-neutral-200 px-4 py-3 hover:border-accent dark:border-neutral-800">
            <div className="font-sans font-semibold">{title}</div>
            <p className="mt-1 font-serif text-sm text-neutral-600 dark:text-neutral-400">{blurb}</p>
          </Link>
        ))}
      </div>

      <h2 className="mt-12 font-sans text-lg font-semibold">AI trends</h2>
      <p className="mb-4 font-sans text-sm text-neutral-500">Short pages on current research directions, with checked sources.</p>
      <ul className="space-y-3 font-serif">
        {trends.map((x) => (
          <li key={x.id}>
            <Link to={`/trend/${x.id}`} className="hover:underline">{x.title}</Link>
            <div className="font-sans text-sm text-neutral-500">{x.summary}</div>
            <TrendStatus t={x} />
          </li>
        ))}
      </ul>
    </div>
  );
}
