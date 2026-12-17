#!/usr/bin/env node
/**
 * Compile compact `.les` drafts into content/ (MDX + exercises JSON + tracks/graph/glossary).
 * Usage: node scripts/author.mjs draft1.les [draft2.les …]   — format: see FORMAT below.
 *
 * FORMAT (one file may hold many lessons, each starting with `@id`):
 *   @id zk.x.y            @track crypto-zk      @chapter chap-id | Chapter title | before:other-chap
 *   @file name            @title …              @minutes 10       @pre id1, id2
 *   @bridge …             @card front || back   @term en | vi | explain
 *   @body                 … raw MDX …
 *   @ex A numeric slug    (types: numeric expression mc tf fill order proof python rust)
 *   ? prompt   = answer   mod 23   verify fn 1 2 3   * right option   o wrong option   t template line
 *   s proof step   r rubric item   starter/tests (fenced block follows)   kata name   - hint   ! solution
 * Lines without a marker continue the previous field; everything inside ``` fences is literal.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const TYPES = { numeric: 'numeric', expression: 'expression', mc: 'multiple-choice', tf: 'true-false-why', fill: 'step-fill', order: 'proof-order', proof: 'proof-write', python: 'code-python', rust: 'code-rust' };
const json = (p) => JSON.parse(readFileSync(p, 'utf8'));
const save = (p, v) => writeFileSync(p, JSON.stringify(v, null, 2) + '\n');
const hash = (s) => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);

/** Put the correct options at stable pseudo-random positions. */
function arrange(opts, seed) {
  const order = opts.map((o, i) => ({ o, k: hash(`${seed}:${i}:${o.text.length}`) })).sort((a, b) => a.k - b.k).map((x) => x.o);
  return { texts: order.map((o) => o.text), right: order.flatMap((o, i) => (o.ok ? [i] : [])) };
}

function parse(src) {
  const lessons = [];
  let L, ex, mode = 'head', sink = null, fence = false;
  for (const line of src.replace(/\r/g, '').split('\n')) {
    if (line.startsWith('```')) fence = !fence;
    const at = !fence && line.match(/^@(id|track|chapter|file|title|minutes|pre|bridge|card|term|body|ex)\b ?(.*)$/);
    if (at) {
      const [, k, v] = at;
      if (k === 'id') { L = { id: v.trim(), cards: [], terms: [], ex: [], body: [] }; lessons.push(L); mode = 'head'; }
      else if (k === 'card') L.cards.push(v.split('||').map((s) => s.trim()));
      else if (k === 'term') L.terms.push(v.split('|').map((s) => s.trim()));
      else if (k === 'body') mode = 'body';
      else if (k === 'ex') {
        const [level, type, slug] = v.trim().split(/\s+/);
        if (!TYPES[type]) throw new Error(`${L.id}: bad type ${type}`);
        ex = { level, type, slug, f: [] }; L.ex.push(ex); mode = 'ex'; sink = null;
      } else L[k] = v.trim();
      continue;
    }
    if (mode === 'body') { L.body.push(line); continue; }
    if (mode !== 'ex') { if (line.trim()) throw new Error(`${L?.id}: stray line ${line}`); continue; }
    const m = !fence && !line.startsWith('```') && line.match(/^(\?|=|\*|o|t|s|r|-|!|mod|verify|starter|tests|kata)(?: (.*))?$/);
    if (m) { sink = [m[1], m[2] ?? '']; ex.f.push(sink); }
    else if (sink) sink[1] += '\n' + line;
    else if (line.trim()) throw new Error(`${L.id}.${ex.slug}: stray ${line}`);
  }
  return lessons;
}

function buildExercise(L, e) {
  const all = (k) => e.f.filter((x) => x[0] === k).map((x) => x[1].trim());
  const one = (k) => all(k)[0];
  const code = (k) => (one(k) ?? '').replace(/^```\w*\n/, '').replace(/\n```$/, '') + '\n';
  const id = `${L.id}.${e.slug}`;
  const out = { id, level: e.level, type: TYPES[e.type], prompt: one('?') };
  const opts = e.f.filter((x) => x[0] === '*' || x[0] === 'o').map((x) => ({ ok: x[0] === '*', text: x[1].trim() }));
  if (e.type === 'numeric') {
    out.answer = all('=').length > 1 ? all('=') : one('=');
    if (one('mod')) out.modulus = Number(one('mod'));
    if (one('verify')) { const [fn, ...args] = one('verify').split(/\s+/); out.verify = { fn, args: args.map(Number) }; }
  } else if (e.type === 'expression') { out.answer = one('='); if (one('mod')) out.modulus = Number(one('mod')); }
  else if (e.type === 'mc') { const a = arrange(opts, id); out.options = a.texts; out.answer = a.right.length > 1 ? a.right : a.right[0]; }
  else if (e.type === 'tf') { const a = arrange(opts, id); out.answer = one('=') === 'true'; out.reasons = a.texts; out.reason = a.right[0]; }
  else if (e.type === 'fill') out.template = all('t');
  else if (e.type === 'order') out.steps = all('s');
  else if (e.type === 'proof') out.rubric = all('r');
  else if (e.type === 'python') { out.starter = code('starter'); out.tests = code('tests'); }
  else if (e.type === 'rust') out.kata = one('kata');
  out.hints = all('-'); out.solution = one('!');
  if (out.hints.length !== 3 || !out.solution || !out.prompt) throw new Error(`${id}: needs a prompt, 3 hints and a solution`);
  if ((e.type === 'mc' || e.type === 'tf') && !opts.some((o) => o.ok)) throw new Error(`${id}: no correct option`);
  return out;
}

for (const file of process.argv.slice(2)) {
  for (const L of parse(readFileSync(file, 'utf8'))) {
    const pre = (L.pre ?? '').split(',').map((s) => s.trim()).filter(Boolean);
    const q = JSON.stringify;
    const head = ['---', `id: ${L.id}`, `track: ${L.track}`, `chapter: ${L.chapter.split('|')[0].trim()}`, `title: ${q(L.title)}`, `minutes: ${L.minutes ?? 10}`,
      `prerequisites: [${pre.join(', ')}]`, `researchBridge: ${q(L.bridge)}`, 'flashcards:', ...L.cards.flatMap(([f, b]) => [`  - front: ${q(f)}`, `    back: ${q(b)}`]), '---', ''].join('\n');
    mkdirSync(`content/${L.track}`, { recursive: true });
    mkdirSync(`content/exercises/${L.track}`, { recursive: true });
    writeFileSync(`content/${L.track}/${L.file}.mdx`, head + '\n' + L.body.join('\n').trim() + '\n');
    save(`content/exercises/${L.track}/${L.id}.json`, L.ex.map((e) => buildExercise(L, e)));

    const tracks = json('content/tracks.json');
    const [cid, ctitle, where] = L.chapter.split('|').map((s) => s.trim());
    const T = tracks.find((t) => t.id === L.track);
    let C = T.chapters.find((c) => c.id === cid);
    if (!C) {
      C = { id: cid, title: ctitle, lessons: [] };
      const i = where ? T.chapters.findIndex((c) => c.id === where.replace('before:', '')) : -1;
      if (i < 0) T.chapters.push(C); else T.chapters.splice(i, 0, C);
    }
    if (!C.lessons.includes(L.id)) C.lessons.push(L.id);
    save('content/tracks.json', tracks);
    const graph = json('content/graph.json'); graph[L.id] = pre; save('content/graph.json', graph);
    const glossary = json('content/glossary.json');
    for (const [en, vi, explain] of L.terms) if (!glossary.some((g) => g.en.toLowerCase() === en.toLowerCase())) glossary.push({ en, vi, explain });
    save('content/glossary.json', glossary);
    const n = (l) => L.ex.filter((e) => e.level === l).length;
    console.log(`${existsSync(`content/${L.track}/${L.file}.mdx`) ? 'ok' : '??'} ${L.id} ${n('A')}/${n('B')}/${n('C')}`);
  }
}
