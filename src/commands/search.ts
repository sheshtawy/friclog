import chalk from 'chalk';
import { format, parseISO } from 'date-fns';
import { loadConfig, isInitialized } from '../lib/config.js';
import { readAllEntries } from '../lib/storage.js';
import { colorType } from '../lib/formatter.js';

export async function runSearch(query: string): Promise<void> {
  if (!isInitialized()) {
    console.error(chalk.red('✗') + ' friclog not initialized. Run: fric init');
    process.exit(1);
  }

  const config = loadConfig();
  const all = await readAllEntries(config);
  const pattern = new RegExp(query, 'i');

  const matches = all.filter(e =>
    pattern.test(e.body) ||
    pattern.test(e.type) ||
    pattern.test(e.category) ||
    e.tags.some(t => pattern.test(t))
  );

  if (matches.length === 0) {
    console.log(chalk.dim(`\n  No entries matching "${query}".`));
    return;
  }

  console.log('\n' + chalk.bold(`  Search: "${query}"`) + chalk.dim(` — ${matches.length} match(es)\n`));

  for (const e of matches) {
    const day = format(parseISO(e.date), 'yyyy-MM-dd HH:mm');
    const highlighted = e.body.replace(pattern, m => chalk.bgYellow.black(m));
    console.log(`  ${chalk.dim(day)} · ${colorType(e.type)} · ${chalk.dim(e.category)}`);
    console.log(`    ${highlighted}\n`);
  }
}
