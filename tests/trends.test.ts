import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { lessonExists } from '../src/engine/content';
import { needsUpdate, trendHasPage, trends } from '../src/engine/trends';

describe('trend pages', () => {
  it('each has a page, a review date, sources and existing lessons', () => {
    expect(new Set(trends.map((t) => t.id)).size).toBe(trends.length);
    for (const t of trends) {
      expect(trendHasPage(t.id), t.id).toBe(true);
      expect(t.lastReviewed).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(t.sources.length).toBeGreaterThan(0);
      for (const [, id] of t.sources) expect(id).toMatch(/^\d{4}\.\d{5}$/);
      for (const l of t.lessons) expect(lessonExists(l), `${t.id} → ${l}`).toBe(true);
      const md = readFileSync(`content/trends/${t.id}.md`, 'utf8');
      for (const h of ['## What it is', '## Core idea', '## Security and blockchain link', '## Question to keep in mind']) expect(md, t.id).toContain(h);
    }
  });
  it('is stale after six months', () => {
    expect(needsUpdate({ lastReviewed: '2026-01-10' }, new Date('2026-07-09'))).toBe(false);
    expect(needsUpdate({ lastReviewed: '2026-01-10' }, new Date('2026-07-11'))).toBe(true);
  });
});
