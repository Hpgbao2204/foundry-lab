import { useEffect } from 'react';
import { Link, NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { useSettings } from './settings';
import { db } from '../db/db';
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { LessonPage } from './pages/LessonPage';
import { ReviewPage } from './pages/ReviewPage';
import { GlossaryPage } from './pages/GlossaryPage';
import { NotesPage } from './pages/NotesPage';
import { SettingsPage } from './pages/SettingsPage';
import { ProblemSetPage } from './pages/ProblemSetPage';
import { MixedReviewPage } from './pages/MixedReviewPage';
import { DecoderPage } from './pages/DecoderPage';
import { TrendPage } from './pages/TrendPage';
import { BookIndexPage, ChapterPage } from './pages/BookPage';
import { PracticePage } from './pages/PracticePage';
import { PracticeHubPage } from './pages/PracticeHubPage';
import { ToolsPage } from './pages/ToolsPage';

/** Four places: read theory, take lessons, practise, and everything else. Sub-pages light up their section. */
const nav = [
  ['/book', 'Book', ['/book']],
  ['/lessons', 'Lessons', ['/lessons', '/lesson/', '/problem-set/']],
  ['/practice', 'Practice', ['/practice', '/review', '/mixed']],
  ['/tools', 'Tools', ['/tools', '/glossary', '/notes', '/decoder', '/trend/']],
] as const;

const linkClass = (active: boolean) =>
  active
    ? 'text-neutral-950 underline decoration-accent decoration-2 underline-offset-[6px] dark:text-white'
    : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-200';

export function App() {
  const { theme, fontSize, load } = useSettings();
  useEffect(() => {
    void load();
  }, [load]);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.dataset.size = fontSize;
  }, [theme, fontSize]);

  const dueCount = useLiveQuery(() => db.cards.where('due').belowOrEqual(Date.now()).count(), [], 0);
  const { pathname } = useLocation();

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-neutral-200 bg-paper/90 backdrop-blur dark:border-neutral-800">
        <nav className="mx-auto flex max-w-4xl items-center gap-x-3 px-4 py-3 font-sans text-sm sm:gap-x-6 sm:px-5">
          <Link to="/" className="mr-1 font-semibold tracking-tight sm:mr-3" aria-label="Home">
            forge<span className="text-accent">·</span><span className="hidden sm:inline">lab</span>
          </Link>
          {nav.map(([to, label, prefixes]) => (
            <Link key={to} to={to} className={linkClass(prefixes.some((p) => pathname.startsWith(p)))}>
              {label}
              {to === '/practice' && dueCount > 0 && <span className="ml-1 text-accent">{dueCount}</span>}
            </Link>
          ))}
          <NavLink to="/settings" aria-label="Settings" title="Settings" className={({ isActive }) => `ml-auto text-base ${linkClass(isActive)}`}>
            ⚙
          </NavLink>
        </nav>
      </header>
      <main className="mx-auto max-w-4xl px-5 py-10">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/lessons" element={<CatalogPage />} />
          <Route path="/catalog" element={<Navigate to="/lessons" replace />} />
          <Route path="/practice" element={<PracticeHubPage />} />
          <Route path="/tools" element={<ToolsPage />} />
          <Route path="/lesson/:id" element={<LessonPage />} />
          <Route path="/review" element={<ReviewPage />} />
          <Route path="/mixed" element={<MixedReviewPage />} />
          <Route path="/problem-set/:track/:chapter" element={<ProblemSetPage />} />
          <Route path="/practice/:id" element={<PracticePage />} />
          <Route path="/decoder" element={<DecoderPage />} />
          <Route path="/book" element={<BookIndexPage />} />
          <Route path="/book/:id" element={<ChapterPage />} />
          <Route path="/trend/:id" element={<TrendPage />} />
          <Route path="/glossary" element={<GlossaryPage />} />
          <Route path="/notes" element={<NotesPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<p>Page not found.</p>} />
        </Routes>
      </main>
    </div>
  );
}
