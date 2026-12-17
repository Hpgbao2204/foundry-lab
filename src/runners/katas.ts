/** Rust kata sources shown in the app; the runner itself lives in server/rust-runner.mjs. */
const starters = import.meta.glob<string>('/rust-katas/*/src/lib.rs', { eager: true, query: '?raw', import: 'default' });
const tests = import.meta.glob<string>('/rust-katas/*/tests/kata.rs', { eager: true, query: '?raw', import: 'default' });

export const kataExists = (k: string) => `/rust-katas/${k}/tests/kata.rs` in tests;
export const kataStarter = (k: string) => starters[`/rust-katas/${k}/src/lib.rs`] ?? '';
export const kataTests = (k: string) => tests[`/rust-katas/${k}/tests/kata.rs`] ?? '';
