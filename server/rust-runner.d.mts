import type { IncomingMessage, ServerResponse } from 'node:http';

export interface KataResult {
  ok: boolean;
  tests: { name: string; ok: boolean; detail?: string }[];
  output: string;
  error?: string;
}
export function findToolchain(): Promise<'native' | 'wsl' | null>;
export function kataNames(): string[];
export function parseTests(out: string): KataResult['tests'];
export function runKata(kata: string, code: string): Promise<KataResult>;
export function isTrusted(req: IncomingMessage): boolean;
export function handle(req: IncomingMessage, res: ServerResponse): Promise<void>;
