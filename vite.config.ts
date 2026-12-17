import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import mdx from '@mdx-js/rollup';
import remarkFrontmatter from 'remark-frontmatter';
import remarkMdxFrontmatter from 'remark-mdx-frontmatter';
import remarkMath from 'remark-math';
import remarkGfm from 'remark-gfm';
import rehypeKatex from 'rehype-katex';
import { handle as handleRust } from './server/rust-runner.mjs';
import { lessonMeta } from './scripts/lesson-meta';

export default defineConfig({
  // GitHub Pages serves the site from /<repo>/; the deploy workflow sets this
  base: process.env.BASE_PATH ?? '/',
  plugins: [
    lessonMeta(),
    {
      name: 'rust-runner',
      configureServer(server) {
        server.middlewares.use('/api/rust', (req, res) => void handleRust(req, res));
      },
    },
    {
      enforce: 'pre',
      ...mdx({
        remarkPlugins: [remarkFrontmatter, [remarkMdxFrontmatter, { name: 'frontmatter' }], remarkMath, remarkGfm],
        rehypePlugins: [[rehypeKatex, { strict: 'ignore' }]],
      }),
    },
    react({ include: /\.(jsx|js|mdx|md|tsx|ts)$/ }),
  ],
  resolve: { dedupe: ['react', 'react-dom'] },
  worker: { format: 'es' },
  server: { host: '127.0.0.1', port: 5173, watch: { ignored: ['**/rust-katas/**/target/**', '**/drafts/**'] } },
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.ts', 'src/**/*.test.ts'],
    setupFiles: ['tests/setup.ts'],
  },
});
