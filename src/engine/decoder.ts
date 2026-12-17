import type { LessonMeta } from '../content-types';
import { allLessons, getLesson, orderedLessonIds, prerequisitesOf } from './content';
import keywordsJson from '../../content/keywords.json';

const keywords = keywordsJson as Record<string, string[]>;

export interface DecodedLesson {
  lesson: LessonMeta;
  /** Phrases found in the pasted text. */
  hits: string[];
  score: number;
}

const normalize = (s: string) => s.replace(/[‐-―−]/g, '-').replace(/\s+/g, ' ');
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Whole-phrase matcher; "-" and " " are interchangeable, plural "s" allowed. Short acronyms keep their case. */
export function phraseRegex(phrase: string): RegExp {
  const acronym = /^[A-Z0-9]{2,5}$/.test(phrase);
  const body = escape(normalize(phrase)).replace(/(\\-|-| )/g, '[- ]');
  return new RegExp(`(?<![A-Za-z0-9])${body}(?:e?s)?(?![A-Za-z0-9])`, acronym ? 'g' : 'gi');
}

const index = allLessons().map((lesson) => {
  const own = keywords[lesson.id] ?? [];
  const seen = new Set(own.map((k) => normalize(k).toLowerCase()));
  const terms = (lesson.terms ?? []).filter((t) => !seen.has(normalize(t).toLowerCase()));
  return { lesson, phrases: [...own.map((p) => ({ p, w: 2 })), ...terms.map((p) => ({ p, w: 1 }))].map((x) => ({ ...x, re: phraseRegex(x.p) })) };
});

/** Rank lessons by which of their keywords and glossary terms appear in `text`. Pure keyword matching, no guessing. */
export function decode(text: string): DecodedLesson[] {
  const src = normalize(text);
  return index
    .map(({ lesson, phrases }) => {
      const found = phrases.map((x) => ({ ...x, n: (src.match(x.re) ?? []).length })).filter((x) => x.n > 0);
      // Repeats help a little, different phrases help a lot.
      return { lesson, hits: found.map((x) => x.p), score: found.reduce((s, x) => s + x.w * (1 + Math.log2(x.n)), 0) };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);
}

/** The lessons plus every prerequisite, in reading order, without the ones already read. */
export function studyPath(ids: string[], read: Set<string>): LessonMeta[] {
  const need = new Set<string>();
  const visit = (id: string) => {
    if (need.has(id) || read.has(id)) return;
    need.add(id);
    prerequisitesOf(id).forEach(visit);
  };
  ids.forEach(visit);
  return orderedLessonIds().filter((id) => need.has(id)).map((id) => getLesson(id)!);
}
