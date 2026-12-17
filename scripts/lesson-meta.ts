import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { parse } from 'yaml';
import type { Plugin } from 'vite';

const VIRTUAL = 'virtual:lesson-meta';

function mdxFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? mdxFiles(p) : p.endsWith('.mdx') ? [p] : [];
  });
}

/**
 * Serves every lesson's frontmatter as one small module, so the catalog does not have to
 * import the compiled lessons (each lesson stays in its own lazy chunk).
 */
export function lessonMeta(contentDir = resolve('content')): Plugin {
  return {
    name: 'lesson-meta',
    resolveId: (id) => (id === VIRTUAL ? '\0' + VIRTUAL : undefined),
    load(id) {
      if (id !== '\0' + VIRTUAL) return;
      const meta: Record<string, unknown> = {};
      for (const f of mdxFiles(contentDir)) {
        const src = readFileSync(f, 'utf8');
        const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---/);
        if (m) meta['/content/' + relative(contentDir, f).replace(/\\/g, '/')] = {
          ...parse(m[1]!),
          terms: [...new Set([...src.matchAll(/<Term en="([^"]+)"/g)].map((t) => t[1]!))],
        };
      }
      return `export default ${JSON.stringify(meta)}`;
    },
    configureServer(server) {
      const refresh = (f: string) => {
        if (!f.endsWith('.mdx')) return;
        const mod = server.moduleGraph.getModuleById('\0' + VIRTUAL);
        if (mod) server.moduleGraph.invalidateModule(mod);
      };
      for (const ev of ['add', 'change', 'unlink'] as const) server.watcher.on(ev, refresh);
    },
  };
}
