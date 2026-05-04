import chalk from 'chalk';
import { format } from 'date-fns';
import { loadConfig, isInitialized } from '../lib/config.js';
import { readTodayEntries, readWeekEntries, readLastNDaysEntries, readLastNWeeksEntries } from '../lib/storage.js';
import { formatEntryTable } from '../lib/formatter.js';
import type { EntryType } from '../lib/types.js';

interface ListOptions {
  week?: boolean;
  type?: EntryType;
  days?: number;
  weeks?: number;
}

export async function runList(options: ListOptions): Promise<void> {
  if (!isInitialized()) {
    console.error(chalk.red('✗') + ' friclog not initialized. Run: fric init');
    process.exit(1);
  }

  const config = loadConfig();
  let entries;
  let label: string;

  if (options.days) {
    const from = new Date();
    from.setDate(from.getDate() - options.days);
    entries = await readLastNDaysEntries(config, options.days, options.type);
    label = `Last ${options.days} day${options.days !== 1 ? 's' : ''} · ${format(from, 'MMM d')}–${format(new Date(), 'MMM d, yyyy')}`;
  } else if (options.weeks) {
    const from = new Date();
    from.setDate(from.getDate() - options.weeks * 7);
    entries = await readLastNWeeksEntries(config, options.weeks, options.type);
    label = `Last ${options.weeks} week${options.weeks !== 1 ? 's' : ''} · ${format(from, 'MMM d')}–${format(new Date(), 'MMM d, yyyy')}`;
  } else if (options.week) {
    entries = await readWeekEntries(config, new Date(), options.type);
    label = `Week of ${format(new Date(), 'MMM d, yyyy')}`;
  } else {
    entries = await readTodayEntries(config, options.type);
    label = `Today · ${format(new Date(), 'EEEE, MMM d')}`;
  }

  console.log('\n' + chalk.bold(`  ${label}`) + chalk.dim(` (${entries.length} entries)\n`));
  console.log(formatEntryTable(entries));
}
