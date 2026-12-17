import { STORES, type ForgeDB } from '../db/db';
import { reviveCard } from './srs';
import type { Card } from 'ts-fsrs';

export interface Backup {
  app: 'forge-lab';
  version: 1;
  exportedAt: string;
  data: Record<(typeof STORES)[number], unknown[]>;
}

/** Secrets (the tutor API key) stay in this browser: never exported, never overwritten by an import. */
const isSecret = (row: unknown) => String((row as { key?: unknown }).key ?? '').startsWith('secret:');

export async function exportAll(db: ForgeDB): Promise<Backup> {
  const data = {} as Backup['data'];
  for (const s of STORES) data[s] = (await db.table(s).toArray()).filter((r) => s !== 'settings' || !isSecret(r));
  return { app: 'forge-lab', version: 1, exportedAt: new Date().toISOString(), data };
}

export async function importAll(db: ForgeDB, backup: Backup) {
  if (backup?.app !== 'forge-lab' || backup.version !== 1) throw new Error('Not a forge-lab backup file.');
  await db.transaction('rw', STORES.map((s) => db.table(s)), async () => {
    for (const s of STORES) {
      const kept = s === 'settings' ? (await db.settings.toArray()).filter(isSecret) : [];
      const rows = [...(backup.data[s] ?? []).filter((r) => s !== 'settings' || !isSecret(r)), ...kept];
      await db.table(s).clear();
      const fixed =
        s === 'cards'
          ? rows.map((r) => {
              const row = r as { fsrs: Card };
              const fsrs = reviveCard(row.fsrs);
              return { ...row, fsrs, due: fsrs.due.getTime() };
            })
          : rows;
      await db.table(s).bulkPut(fixed);
    }
  });
}
