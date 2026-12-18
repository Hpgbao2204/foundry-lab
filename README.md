# foundry-lab

A local-first study app for re-learning the math behind crypto/ZK, systems security, Rust, ML, and quantum computing.
Theory is short and readable; the core is **exercises with step-by-step hints** (no answer until you ask twice).

The full design is in [SPEC.md](SPEC.md) (package name: `forge-lab`). **Current status and next steps: [PROGRESS.md](PROGRESS.md).**

## Run

```bash
npm install
npm run dev            # http://127.0.0.1:5173
npm test               # unit tests (Vitest)
npm run verify-content # re-computes every numeric answer in content/
npm run build
```

Everything is stored in your browser (IndexedDB). There is no login and no server.

## What is in it

Four sections: **Book** (theory), **Lessons** (with exercises), **Practice** (flashcards, redo queue, weekly mix) and **Tools** (glossary, notes, paper decoder, AI trends). Home shows where to continue and what is due.


- **The Book**: Vietnamese chapters on crypto and blockchain standards (HPKE, ML-KEM, VRF, OPRF, DID, VC/SD-JWT/BBS, OpenID4VP, EIP-712/1559/4844/4337/7702, ERC-8004), each with formulas, a small worked example and links to the sources.
- **Lessons** (MDX + KaTeX): Why it matters → Intuition → Definition/Theorem → Worked example → Common pitfalls → Exercises → Summary. Hover a term to see its Vietnamese explanation.
- **Exercises**, levels A (compute) / B (understand) / C (prove). Types: numeric (mod p, fractions), expression, multiple choice, true/false + why, fill the steps, order the proof, write a proof (rubric self-check).
- **Hint ladder**: direction → tool → first step → full solution. Exercises that needed hint 3+ come back after 3 days.
- **Generators**: endless fresh numbers for gcd, Bézout, modular inverse, linear congruences, etc.
- **Flashcards** with FSRS spaced repetition, chapter **problem sets**, a **weekly mixed review**, notes with Markdown export, JSON backup.

## Adding content

No code changes needed:

- Lesson: `content/<track>/<name>.mdx`, then list its id in `content/tracks.json` and `content/graph.json`.
- Exercises: `content/exercises/<track>/<lesson-id>.json`.
- Terms: `content/glossary.json`.
- Book chapter: `content/book/<id>.md`, then add it to `content/book/_toc.json` with its sources.

The tests check the structure, the A/B/C counts, the glossary, and recompute answers.

## Online

https://hpgbao2204.github.io/foundry-lab/ (published from `master` by GitHub Actions). Progress stays in each browser; use Settings → backup to move it between devices.

## Status

All milestones (M1–M9) are built: 65 lessons and 495 exercises in math, crypto/ZK, systems security, Rust, ML and quantum, plus a 16-chapter book on standards, AI trend pages, an offline paper decoder and an optional AI tutor (off by default). Details and known gaps: [PROGRESS.md](PROGRESS.md).

Rust katas need `npm run dev` and either cargo with a linker or WSL. Python exercises download Pyodide on first use.
