import chalk from 'chalk';
import { format } from 'date-fns';
import { loadConfig, isInitialized } from '../lib/config.js';
import { readTodayEntries, readWeekEntries } from '../lib/storage.js';
import { formatEntryTable } from '../lib/formatter.js';
import type { EntryType } from '../lib/types.js';

interface ListOptions {
  week?: boolean;
  type?: EntryType;
}

export async function runList(options: ListOptions): Promise<void> {
  if (!isInitialized()) {
    console.error(chalk.red('✗') + ' friclog not initialized. Run: fric init');
    process.exit(1);
  }

  const config = loadConfig();
  const entries = options.week
    ? await readWeekEntries(config, new Date(), options.type)
    : await readTodayEntries(config, options.type);

  const label = options.week
    ? `Week of ${format(new Date(), 'MMM d, yyyy')}`
    : `Today · ${format(new Date(), 'EEEE, MMM d')}`;

  console.log('\n' + chalk.bold(`  ${label}`) + chalk.dim(` (${entries.length} entries)\n`));
  console.log(formatEntryTable(entries));
}
