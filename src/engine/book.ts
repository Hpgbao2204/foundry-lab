import type { ComponentType } from 'react';
import toc from '../../content/book/_toc.json';

export interface Chapter {
  id: string;
  title: string;
  sources: [title: string, url: string][];
}
export interface Part {
  part: string;
  chapters: Chapter[];
}

export const parts = toc as unknown as Part[];
export const chapters = parts.flatMap((p) => p.chapters);
/** The date the chapters were last checked against their sources. */
export const BOOK_CHECKED = '2026-12-18';

const pages = import.meta.glob<{ default: ComponentType<{ components?: Record<string, unknown> }> }>('/content/book/*.md');
export const chapterHasPage = (id: string) => `/content/book/${id}.md` in pages;
export const loadChapter = async (id: string) => (await pages[`/content/book/${id}.md`]?.())?.default;
