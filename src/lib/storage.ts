import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { globby } from 'globby';
import { startOfDay, endOfDay, startOfWeek, endOfWeek, parseISO, isWithinInterval } from 'date-fns';
import type { Entry, EntryType } from './types.js';
import { parseEntryFile, serializeEntry, entryFileName } from './entry.js';
import { entriesDir, reviewsDir } from './config.js';
import type { Config } from './types.js';

export async function writeEntry(entry: Entry, config: Config): Promise<string> {
  const dir = entriesDir(config);
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  const fileName = entryFileName(entry);
  const filePath = join(dir, fileName);
  writeFileSync(filePath, serializeEntry(entry), 'utf8');
  return filePath;
}

export async function readAllEntries(config: Config): Promise<Entry[]> {
  const dir = entriesDir(config);
  if (!existsSync(dir)) return [];
  const files = await globby('*.md', { cwd: dir, absolute: true });
  return files
    .map(f => parseEntryFile(readFileSync(f, 'utf8'), f))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export async function readEntriesInRange(
  config: Config,
  from: Date,
  to: Date,
  typeFilter?: EntryType
): Promise<Entry[]> {
  const all = await readAllEntries(config);
  return all.filter(e => {
    const d = parseISO(e.date);
    const inRange = isWithinInterval(d, { start: startOfDay(from), end: endOfDay(to) });
    const typeMatch = !typeFilter || e.type === typeFilter;
    return inRange && typeMatch;
  });
}

export async function readTodayEntries(config: Config, typeFilter?: EntryType): Promise<Entry[]> {
  const now = new Date();
  return readEntriesInRange(config, now, now, typeFilter);
}

export async function readWeekEntries(config: Config, refDate = new Date(), typeFilter?: EntryType): Promise<Entry[]> {
  const start = startOfWeek(refDate, { weekStartsOn: 1 });
  const end = endOfWeek(refDate, { weekStartsOn: 1 });
  return readEntriesInRange(config, start, end, typeFilter);
}

export async function readLastWeekEntries(config: Config): Promise<Entry[]> {
  const lastWeek = new Date();
  lastWeek.setDate(lastWeek.getDate() - 7);
  return readWeekEntries(config, lastWeek);
}

export async function readLastNDaysEntries(config: Config, n: number, typeFilter?: EntryType): Promise<Entry[]> {
  const to = new Date();
  const from = new Date();
  from.setDate(from.getDate() - n);
  return readEntriesInRange(config, from, to, typeFilter);
}

export async function readLastNWeeksEntries(config: Config, n: number, typeFilter?: EntryType): Promise<Entry[]> {
  const to = new Date();
  const from = new Date();
  from.setDate(from.getDate() - n * 7);
  return readEntriesInRange(config, from, to, typeFilter);
}

export function writeReview(content: string, fileName: string, config: Config): string {
  const dir = reviewsDir(config);
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  const filePath = join(dir, fileName);
  writeFileSync(filePath, content, 'utf8');
  return filePath;
}
