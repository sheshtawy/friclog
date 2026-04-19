import chalk from 'chalk';
import Table from 'cli-table3';
import { format, parseISO } from 'date-fns';
import type { Entry, EntryType } from './types.js';

const TYPE_COLOR: Record<EntryType, (s: string) => string> = {
  friction: chalk.red,
  idea: chalk.green,
  problem: chalk.yellow,
  win: chalk.cyan,
};

export function colorType(type: EntryType): string {
  return TYPE_COLOR[type](type);
}

export function formatEntryTable(entries: Entry[]): string {
  if (entries.length === 0) return chalk.dim('No entries found.');

  const table = new Table({
    head: ['Time', 'Type', 'Category', 'Note'].map(h => chalk.bold(h)),
    colWidths: [10, 10, 14, 60],
    wordWrap: true,
    style: { head: [], border: ['grey'] },
  });

  for (const e of entries) {
    const time = format(parseISO(e.date), 'HH:mm');
    const snippet = e.body.length > 55 ? e.body.slice(0, 55) + '…' : e.body;
    table.push([chalk.dim(time), colorType(e.type), chalk.dim(e.category), snippet]);
  }

  return table.toString();
}

export function formatReviewTerminal(
  entries: Entry[],
  weekLabel: string
): string {
  const lines: string[] = [];
  lines.push(chalk.bold(`\n  Weekly Review — ${weekLabel}\n`));

  const byType = groupBy(entries, e => e.type);
  const typeSummary = (['friction', 'idea', 'problem', 'win'] as EntryType[])
    .map(t => `${colorType(t)}: ${byType[t]?.length ?? 0}`)
    .join('  ');
  lines.push('  ' + typeSummary);

  const byCategory = groupBy(entries, e => e.category);
  const topCats = Object.entries(byCategory)
    .sort((a, b) => b[1].length - a[1].length)
    .slice(0, 4)
    .map(([cat, es]) => `${chalk.dim(cat)} (${es.length})`)
    .join('  ');
  lines.push('  ' + chalk.bold('Top categories: ') + topCats + '\n');

  for (const type of ['friction', 'idea', 'problem', 'win'] as EntryType[]) {
    const group = byType[type];
    if (!group?.length) continue;
    lines.push('  ' + chalk.bold(TYPE_COLOR[type](capitalize(type) + 's')));
    for (const e of group) {
      const day = format(parseISO(e.date), 'MMM d');
      const snippet = e.body.length > 70 ? e.body.slice(0, 70) + '…' : e.body;
      lines.push(`    ${chalk.dim(day)} · ${chalk.dim(e.category)} · ${snippet}`);
    }
    lines.push('');
  }

  lines.push(chalk.dim('  Review saved to ~/friclog/reviews/'));
  return lines.join('\n');
}

function groupBy<T>(arr: T[], key: (item: T) => string): Record<string, T[]> {
  return arr.reduce<Record<string, T[]>>((acc, item) => {
    const k = key(item);
    (acc[k] ??= []).push(item);
    return acc;
  }, {});
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
