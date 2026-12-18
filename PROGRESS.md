# Progress

Living status of the build. Update this file at the end of every work session.
Last updated: 2026-12-18.

## Milestones (SPEC §11)

| # | Goal | Status |
|---|---|---|
| M1 | App shell, MDX lessons, glossary hover, IndexedDB, FSRS flashcards | ✅ done |
| M2 | Exercise engine (all types), hint ladder, generators, problem sets, mixed review | ✅ done |
| M3 | Math content | ✅ done (eigen/SVD and calculus left out, see gaps) |
| M4 | Crypto / ZK track | ✅ done |
| M5 | Systems Security track + Paper Decoder (offline) | ✅ done |
| M6 | Rust runner + 6 katas | ✅ done |
| M7 | Pyodide + ML / DL track | ✅ done |
| M8 | Quantum (statevector simulator) + 9 AI trend pages | ✅ done |
| M9 | AI tutor (optional, off by default) | ✅ built; tested with a faked API reply only, never with a real key |

## Lessons so far (65)

| Track | Chapter | Lesson id | Exercises (A/B/C) |
|---|---|---|---|
| math | logic | `math.logic.proof-techniques` | 5 / 4 / 2 |
| math | number-theory | `math.nt.gcd-euclid` | 6 / 3 / 2 |
| math | number-theory | `math.nt.mod-arith` | 6 / 4 / 2 |
| math | number-theory | `math.nt.fermat` | 5 / 3 / 1 |
| math | number-theory | `math.nt.crt` | 4 / 3 / 1 |
| math | abstract-algebra | `math.algebra.groups` | 5 / 3 / 1 |
| math | abstract-algebra | `math.algebra.subgroups-cosets` | 6 / 3 / 2 |
| math | abstract-algebra | `math.algebra.rings-fields` | 5 / 3 / 2 |
| math | abstract-algebra | `math.algebra.finite-fields` | 6 / 3 / 1 |
| math | polynomials | `math.poly.division-roots` | 5 / 3 / 2 |
| math | polynomials | `math.poly.lagrange-interpolation` | 6 / 3 / 1 |
| math | polynomials | `math.poly.schwartz-zippel` | 5 / 3 / 1 |
| math | polynomials | `math.poly.ntt` | 5 / 3 / 1 |
| math | elliptic-curves | `math.ec.reals` | 5 / 3 / 1 |
| math | elliptic-curves | `math.ec.finite-fields` | 6 / 3 / 1 |
| math | elliptic-curves | `math.ec.scalar-dlog` | 6 / 3 / 1 |
| math | elliptic-curves | `math.ec.pairings` | 2 / 3 / 1 |
| math | probability | `math.prob.birthday` | 5 / 3 / 1 |
| math | linear-algebra | `math.linalg.systems-fp` | 5 / 3 / 1 |
| math | statistics | `math.stats.benchmarking` | 5 / 3 / 1 |
| crypto-zk | provable-security | `zk.games.ind-cpa` | 4 / 3 / 1 |
| crypto-zk | provable-security | `zk.games.euf-cma` | 3 / 3 / 1 |
| crypto-zk | commitments | `zk.commit.pedersen` | 5 / 3 / 1 |
| crypto-zk | interactive-proofs | `zk.sigma.schnorr` | 5 / 3 / 1 |
| crypto-zk | interactive-proofs | `zk.sigma.fiat-shamir` | 4 / 3 / 1 |
| crypto-zk | arithmetization | `zk.arith.r1cs-qap` | 4 / 3 / 1 |
| crypto-zk | arithmetization | `zk.arith.underconstrained` | 3 / 3 / 1 |
| crypto-zk | polynomial-proofs | `zk.poly.sumcheck` | 3 / 3 / 1 |
| crypto-zk | polynomial-proofs | `zk.poly.kzg` | 4 / 2 / 1 |
| crypto-zk | polynomial-proofs | `zk.poly.fri` | 3 / 3 / 1 |
| crypto-zk | formal-verification | `zk.formal.protocol-verification` | 2 / 3 / 1 |
| rust | basics | `rust.basics.ownership` | 5 / 3 / 1 |
| rust | basics | `rust.basics.structs-traits` | 5 / 2 / 1 |
| rust | basics | `rust.basics.error-handling` | 6 / 3 / 1 |
| rust | basics | `rust.basics.iterators-closures` | 5 / 3 / 1 |
| rust | basics | `rust.basics.generics` | 5 / 3 / 1 |
| rust | basics | `rust.basics.lifetimes` | 5 / 3 / 1 |
| rust | katas | `rust.katas.field` | 2 / 3 / 1 |
| rust | katas | `rust.katas.curves` | 2 / 2 / 1 |
| rust | katas | `rust.katas.protocols` | 2 / 3 / 1 |
| syssec | reading-papers | `sec.read.papers` | 3 / 2 / 1 |
| syssec | memory-safety | `sec.mem.exploitation` | 3 / 3 / 1 |
| syssec | fuzzing | `sec.fuzz.coverage` | 3 / 3 / 1 |
| syssec | program-analysis | `sec.analysis.symbolic` | 3 / 3 / 1 |
| syssec | os-security | `sec.os.isolation` | 2 / 3 / 1 |
| syssec | hardware-tee | `sec.hw.tee-side-channels` | 3 / 3 / 1 |
| syssec | web-security | `sec.web.origins` | 2 / 3 / 1 |
| syssec | network-security | `sec.net.tls-tor` | 3 / 3 / 1 |
| syssec | authentication | `sec.auth.passwords-passkeys` | 3 / 3 / 1 |
| syssec | privacy | `sec.privacy.dp` | 3 / 3 / 1 |
| syssec | ml-security | `sec.mlsec.attacks` | 3 / 3 / 1 |
| syssec | blockchain-security | `sec.chain.defi-attacks` | 3 / 3 / 1 |
| ml | learning | `ml.basics.logistic` | 2 / 2 / 1 |
| ml | learning | `ml.basics.evaluation` | 2 / 2 / 1 |
| ml | deep-learning | `ml.deep.backprop` | 3 / 2 / 1 |
| ml | deep-learning | `ml.deep.optimizers` | 2 / 2 / 1 |
| ml | transformers | `ml.transformers.attention` | 2 / 2 / 1 |
| ml | transformers | `ml.transformers.gpt` | 3 / 2 / 1 |
| ml | transformers | `ml.transformers.diffusion` | 2 / 2 / 1 |
| quantum | qubits | `q.basics.qubits` | 2 / 2 / 1 |
| quantum | qubits | `q.basics.entanglement` | 3 / 2 / 1 |
| quantum | algorithms | `q.algo.deutsch-jozsa` | 2 / 2 / 1 |
| quantum | algorithms | `q.algo.grover` | 2 / 2 / 1 |
| quantum | algorithms | `q.algo.shor` | 3 / 2 / 1 |
| quantum | post-quantum | `q.pqc.lwe` | 2 / 2 / 1 |

Generators (`src/generators/index.ts`): `gcd`, `bezout`, `modInverse`, `negMod`, `mulAddMod`, `linearCongruence`, `fermatPow`, `elementOrder`, `crt2`, `addSubgroup`, `polyRemainder`, `shamir`, `ecAdd`, `linear2`.

Widgets usable in MDX (`mdxComponents` in `src/widgets/lesson-components.tsx`): `InterpolationPlot` (drag points, see the interpolating polynomial and f(0)), `EcAddPlot` (chord-and-tangent on y² = x³ − x + 1).
Curve arithmetic lives in `src/lib/ec.ts` (real + F_p, double-and-add, point counting); verify fns `ecAddX/Y`, `ecMulX/Y`, `ecCount`, `ecOrder`, `ecLog`.
Exercise prompts support fenced code blocks (```` ```rust ```` … ```` ``` ````) via `MathText`.
Answers in 𝔽_{2^k} are typed as bit strings ("011"); verify fns `gf2MulBits`/`xorBits` return the bit string read as a decimal number.
Hand-computed numbers of the algebra/polynomial/curve/NTT lessons are re-checked in `tests/algebra.test.ts` (probability in `tests/probability.test.ts`).
Display math must be written as `$$` on its own line, then the formula, then `$$` (single-line `$$…$$` renders inline) — `tests/mdx-lint.test.ts` enforces it.

## Layout (2026-12-18)

The user found nine top-level menu items confusing. The nav now has four places plus a settings gear: **Book** (`/book`), **Lessons** (`/lessons`, old `/catalog` redirects), **Practice** (`/practice`: flashcards due, exercises to redo, weekly mix; badge = cards due) and **Tools** (`/tools`: glossary, notes, paper decoder, AI trends). Sub-pages light up their section (`nav` prefixes in `App.tsx`). Home has three blocks: Continue (last book chapter + current lesson), Practice today, Library (Book and Lessons). Book progress (`book:last`, `book:read`) is stored in the settings table by `src/engine/bookProgress.ts`, so it is in the backup; the contents page marks opened chapters with ✓.

## How the newer parts work

- **Authoring:** lessons can be drafted as one `.les` file (`drafts/`, git-ignored) and compiled by `scripts/author.mjs` into MDX + exercises + glossary + graph. The committed MDX/JSON is the source of truth.
- **Rust katas:** `rust-katas/<kata>` (starter `src/lib.rs`, `tests/kata.rs`, `solution.rs`). The dev server exposes `/api/rust` (`server/rust-runner.mjs`), loopback and same-origin only; it runs the learner's code on this machine without a sandbox. It uses native cargo if it can link, otherwise WSL; `FORGE_RUST=native|wsl` forces one. This machine has no MSVC linker, so it uses WSL. Katas work only under `npm run dev`, not in a static build.
- **Python exercises:** Pyodide in a Web Worker (`src/runners/`), downloaded from the jsDelivr CDN on first use, so the first run needs internet. 20 s limit.
- **`npm run check-code`** runs every reference solution and checks every starter fails (`--python` skips Rust). Needs Python + numpy, and cargo or WSL.
- **Quantum:** `src/lib/quantum.ts`, `<QuantumLab qubits={2} circuit="H 0; CX 0 1" />`.
- **Paper Decoder:** keyword lists in `content/keywords.json`.
- **AI trends:** `content/trends/*.md` + `_meta.json`. `verified` means the source titles and arXiv ids were checked on arXiv, not that the papers were read in full. After six months a page shows "needs update".
- **Book:** `content/book/*.md` (Vietnamese theory, no exercises) + `_toc.json` (parts, chapters, sources). Routes `/book` and `/book/:id`. `BOOK_CHECKED` in `src/engine/book.ts` is the date the chapters were last compared with their sources. `tests/book.test.ts` checks every chapter exists and recomputes every number in the worked examples. Internal links in `.md` pages go through `MdLink` so they keep the Pages base path.
- **AI tutor:** `src/tutor/`. The key lives in IndexedDB under `secret:tutorKey`; `backup.ts` never exports or overwrites `secret:*` rows. The worked solution is not sent until the learner has opened it or solved the exercise.

## Deployment

`.github/workflows/deploy.yml` tests, builds and publishes to GitHub Pages on every push to `master`: https://hpgbao2204.github.io/foundry-lab/. It needs Settings → Pages → Source = "GitHub Actions" once. `BASE_PATH` sets the subpath at build time; `404.html` is a copy of `index.html` so deep links work. Rust katas do not run there. Progress is stored per browser; move it with the JSON backup in Settings.

## The Book (2026-12-18)

The user wants the site to become **their own theory book** on the standards behind their research: theory and formulas, few drills. 16 chapters in 4 parts, each written from the spec itself:

- Key encapsulation: KEM/DHKEM, HPKE (RFC 9180), ML-KEM (FIPS 203).
- Verifiable randomness and oblivious evaluation: VRF (RFC 9381), OPRF/VOPRF/POPRF (RFC 9497).
- Credentials: W3C DID (v1.0 Rec, v1.1 draft; did:web, did:key), W3C VC/VP 2.0, SD-JWT (RFC 9901), BBS (CFRG draft-16), OpenID4VP 1.0 (Final).
- Ethereum: EIP-191/712, EIP-1559, EIP-4844, ERC-4337, EIP-7702, ERC-8004 (Draft; "EIP-804" does not exist, the user meant 8004).

Ideas for more chapters, only on request: hash-to-curve (RFC 9380), FROST threshold signatures (RFC 9591), OPAQUE (RFC 9807), Privacy Pass, ML-DSA (FIPS 204), OpenID4VCI, SD-JWT VC, ISO mdoc, ERC-1271/6492, ERC-7201. Volatile chapters (BBS draft, ERC-8004 draft, blob limits after later forks, DID v1.1 still a draft) need re-checking; bump `BOOK_CHECKED` only after re-reading the sources.

## Scope and what is left

The goal is a **simple personal study site** (user, 2026-12-18), and its main growth path is now the Book. Nothing below is required. Do not add features unless the user asks. The most useful next work is fixing what feels wrong while actually studying.

Optional, only on request:

- Lessons not written: eigen/SVD, calculus for ML.
- The AI tutor has never run with a real key, so its answer quality is unknown.
- No Playwright smoke test.
- Main JS bundle is about 1.16 MB minified (378 kB gzip); fine for local use.

Easy lessons were skipped on purpose (user's request); newer lessons may have only 2–3 level-A exercises.

## How to continue in a new chat

Open Claude Code in this folder and say e.g. "làm tiếp theo PROGRESS.md". `CLAUDE.md` holds the rules; this file holds the state.
Before finishing a session: `npm test`, `npm run check-code` if code exercises changed, `npm run build`, update this file, commit, push.
