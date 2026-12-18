import { db } from '../db/db';

/** Book reading progress lives in the settings table, so it travels with the JSON backup. */
const LAST = 'book:last';
const READ = 'book:read';

export async function markChapterOpened(id: string) {
  const read = ((await db.settings.get(READ))?.value as string[] | undefined) ?? [];
  await db.settings.bulkPut([
    { key: LAST, value: id },
    { key: READ, value: read.includes(id) ? read : [...read, id] },
  ]);
}

export async function bookProgress() {
  const [last, read] = await db.settings.bulkGet([LAST, READ]);
  return { last: last?.value as string | undefined, read: new Set((read?.value as string[] | undefined) ?? []) };
}
