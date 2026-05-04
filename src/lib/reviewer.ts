import { format, parseISO, getISOWeek, getYear } from 'date-fns';
import matter from 'gray-matter';
import { basename } from 'node:path';
import type { Entry, EntryType } from './types.js';

export function buildWeekLabel(refDate: Date): string {
  return `Week ${getISOWeek(refDate)}, ${getYear(refDate)}`;
}

export function buildWeekFileName(refDate: Date): string {
  const week = String(getISOWeek(refDate)).padStart(2, '0');
  return `${getYear(refDate)}-W${week}.md`;
}

export function buildWeekId(refDate: Date): string {
  return `${getYear(refDate)}-W${String(getISOWeek(refDate)).padStart(2, '0')}`;
}

export function buildRangeLabel(from: Date, to: Date, n: number, unit: 'day' | 'week'): string {
  const plural = n !== 1 ? 's' : '';
  return `Last ${n} ${unit}${plural} (${format(from, 'MMM d')}–${format(to, 'MMM d, yyyy')})`;
}

export function buildRangeFileName(to: Date, suffix: string): string {
  return `${format(to, 'yyyy-MM-dd')}-last-${suffix}.md`;
}

export function buildRangeId(to: Date, suffix: string): string {
  return `${format(to, 'yyyy-MM-dd')}-last-${suffix}`;
}

const CALLOUT: Record<EntryType, string> = {
  friction: 'danger',
  problem: 'warning',
  idea: 'tip',
  win: 'success',
};

function entryCallout(e: Entry): string {
  const type = CALLOUT[e.type];
  const link = e.filePath
    ? `[[entries/${basename(e.filePath, '.md')}|↗]]`
    : '';
  const meta = [`\`${e.category}\``, `\`${e.severity}\``, link].filter(Boolean).join(' · ');
  return `> [!${type}] ${e.body}\n> ${meta}`;
}

function typeSection(type: EntryType, entries: Entry[]): string {
  const heading = capitalize(type) + 's';
  const callouts = entries.map(entryCallout).join('\n\n');
  return `## ${heading}\n\n${callouts}`;
}

export function buildReviewDocument(entries: Entry[], refDate: Date, opts?: { label?: string; id?: string }): string {
  const weekLabel = buildWeekLabel(refDate);
  const week = opts?.id ?? buildWeekId(refDate);

  const byType: Partial<Record<EntryType, Entry[]>> = {};
  for (const e of entries) {
    (byType[e.type] ??= []).push(e);
  }

  const byCategory: Record<string, number> = {};
  for (const e of entries) byCategory[e.category] = (byCategory[e.category] ?? 0) + 1;

  const typeLine = (['friction', 'idea', 'problem', 'win'] as EntryType[])
    .map(t => `${t}: **${byType[t]?.length ?? 0}**`)
    .join(' · ');

  const catLine = Object.entries(byCategory)
    .sort((a, b) => b[1] - a[1])
    .map(([cat, n]) => `${cat} (${n})`)
    .join(' · ');

  const dateRange = `${format(entries[0] ? parseISO(entries[0].date) : refDate, 'MMM d')}–${format(refDate, 'MMM d, yyyy')}`;

  const sections = (['friction', 'problem', 'idea', 'win'] as EntryType[])
    .filter(t => byType[t]?.length)
    .map(t => typeSection(t, byType[t]!))
    .join('\n\n');

  const reviewTitle = opts?.label ? `Review — ${opts.label}` : `Weekly Review — ${weekLabel}`;
  const body = `# ${reviewTitle}

> [!abstract] At a Glance · ${dateRange}
> ${typeLine}
> Top categories: ${catLine}

${sections}

## Reflection

> [!question] What patterns do I notice this week?


> [!question] What is the single most important thing to fix or pursue?


### Start · Stop · Continue
- **Start:**
- **Stop:**
- **Continue:**

## Action Items
- [ ]
- [ ]
- [ ]
`;

  return matter.stringify(body, {
    week,
    generated: format(new Date(), 'yyyy-MM-dd'),
    entries: entries.length,
    tags: ['weekly-review'],
  });
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
