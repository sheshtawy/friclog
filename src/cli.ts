#!/usr/bin/env node
import { Command } from 'commander';
import { runInit, runConfig } from './commands/init.js';
import { runAdd } from './commands/add.js';
import { runList } from './commands/list.js';
import { runReview } from './commands/review.js';
import { runSearch } from './commands/search.js';
import { printCompletion } from './commands/completion.js';
import type { EntryType } from './lib/types.js';
import { TYPE_ALIASES } from './lib/types.js';

const program = new Command();

program
  .name('fric')
  .description('Capture daily frictions, ideas, problems, and wins')
  .version('0.1.0');

// Default action: bare `fric` or `fric "text"` → friction
program
  .argument('[text]', 'Note text (defaults to opening $EDITOR)')
  .action(async (text?: string) => {
    await runAdd('friction', text, {});
  });

// Type subcommands — both shorthand and full word
function addTypeCommand(aliases: string[], type: EntryType) {
  for (const alias of aliases) {
    program
      .command(`${alias} [text]`)
      .description(`Log a ${type}`)
      .option('-s, --severity <level>', 'Severity: low | medium | high')
      .option('-c, --category <cat>', 'Category override')
      .action(async (text: string | undefined, opts) => {
        await runAdd(type, text, opts);
      });
  }
}

addTypeCommand(['f', 'friction'], 'friction');
addTypeCommand(['i', 'idea'], 'idea');
addTypeCommand(['p', 'problem'], 'problem');
addTypeCommand(['w', 'win'], 'win');

program
  .command('list')
  .description('List entries')
  .option('--week', 'Show this week instead of today')
  .option('--days <n>', 'Show entries from the past N days', parseInt)
  .option('--weeks <n>', 'Show entries from the past N weeks', parseInt)
  .option('-t, --type <type>', 'Filter by type: friction | idea | problem | win')
  .action(async (opts) => {
    const type = opts.type ? (TYPE_ALIASES[opts.type] ?? opts.type) : undefined;
    await runList({ week: opts.week, days: opts.days, weeks: opts.weeks, type: type as EntryType | undefined });
  });

program
  .command('review')
  .description('Generate weekly review')
  .option('--last-week', 'Review the previous week instead of current')
  .option('--days <n>', 'Review the past N days', parseInt)
  .option('--weeks <n>', 'Review the past N weeks', parseInt)
  .option('--open', 'Open the review in Obsidian after generating')
  .action(async (opts) => {
    await runReview({ lastWeek: opts.lastWeek, days: opts.days, weeks: opts.weeks, open: opts.open });
  });

program
  .command('search <query>')
  .description('Search entries by text, type, or category')
  .action(async (query: string) => {
    await runSearch(query);
  });

program
  .command('init')
  .description('Initialize friclog vault')
  .option('--completion', 'Also install shell completion')
  .action((opts) => {
    runInit({ completion: opts.completion });
  });

program
  .command('config')
  .description('Show current configuration')
  .action(() => {
    runConfig();
  });

program
  .command('completion')
  .description('Print shell completion script (bash/zsh)')
  .action(() => {
    printCompletion();
  });

program.parse();
