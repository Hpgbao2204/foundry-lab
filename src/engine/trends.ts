import type { ComponentType } from 'react';
import metaJson from '../../content/trends/_meta.json';

export interface Trend {
  id: string;
  title: string;
  summary: string;
  lastReviewed: string; // YYYY-MM-DD
  /** true = the title and arXiv id of every source were checked against arXiv on lastReviewed */
  verified: boolean;
  sources: [title: string, arxivId: string][];
  lessons: string[];
}

export const trends = metaJson as unknown as Trend[];

const pages = import.meta.glob<{ default: ComponentType<{ components?: Record<string, unknown> }> }>('/content/trends/*.md');

export const trendHasPage = (id: string) => `/content/trends/${id}.md` in pages;
export const loadTrend = async (id: string) => (await pages[`/content/trends/${id}.md`]?.())?.default;

/** A page older than six months shows a "needs update" label. */
export function needsUpdate(t: Pick<Trend, 'lastReviewed'>, now = new Date()): boolean {
  const limit = new Date(t.lastReviewed);
  limit.setUTCMonth(limit.getUTCMonth() + 6);
  return now > limit;
}
