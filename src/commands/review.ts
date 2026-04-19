import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import chalk from 'chalk';
import { loadConfig, isInitialized, vaultName, reviewsDir } from '../lib/config.js';
import { readWeekEntries, readLastWeekEntries, writeReview } from '../lib/storage.js';
import { buildReviewDocument, buildWeekFileName, buildWeekLabel, buildWeekId } from '../lib/reviewer.js';
import { formatReviewTerminal } from '../lib/formatter.js';

interface ReviewOptions {
  lastWeek?: boolean;
  open?: boolean;
}

export async function runReview(options: ReviewOptions): Promise<void> {
  if (!isInitialized()) {
    console.error(chalk.red('✗') + ' friclog not initialized. Run: fric init');
    process.exit(1);
  }

  const config = loadConfig();
  const refDate = options.lastWeek
    ? (() => { const d = new Date(); d.setDate(d.getDate() - 7); return d; })()
    : new Date();

  const entries = options.lastWeek
    ? await readLastWeekEntries(config)
    : await readWeekEntries(config);

  if (entries.length === 0) {
    console.log(chalk.dim('\n  No entries found for this period.'));
    return;
  }

  const weekLabel = buildWeekLabel(refDate);
  const fileName = buildWeekFileName(refDate);
  const reviewDoc = buildReviewDocument(entries, refDate);
  const savedPath = writeReview(reviewDoc, fileName, config);
  const relPath = savedPath.replace(process.env.HOME ?? '', '~');

  console.log(formatReviewTerminal(entries, weekLabel));
  console.log(chalk.green('✓') + chalk.dim(` Review written → ${relPath}`));

  if (options.open) {
    openInObsidian(config, buildWeekId(refDate));
  } else {
    console.log(chalk.dim('  Tip: use --open to jump to this review in Obsidian'));
  }
}

function openInObsidian(config: ReturnType<typeof loadConfig>, weekId: string): void {
  const vault = vaultName(config);
  const file = encodeURIComponent(`reviews/${weekId}`);
  const uri = `obsidian://open?vault=${encodeURIComponent(vault)}&file=${file}`;

  const result = spawnSync('open', [uri], { stdio: 'inherit' });
  if (result.error) {
    console.log(chalk.yellow('⚠') + ` Could not open Obsidian: ${result.error.message}`);
    console.log(chalk.dim(`  URI: ${uri}`));
  } else {
    console.log(chalk.green('✓') + chalk.dim(` Opened in Obsidian → reviews/${weekId}`));
  }
}
