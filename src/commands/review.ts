import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import chalk from 'chalk';
import { loadConfig, isInitialized, vaultName, reviewsDir } from '../lib/config.js';
import { readWeekEntries, readLastWeekEntries, readLastNDaysEntries, readLastNWeeksEntries, writeReview } from '../lib/storage.js';
import {
  buildReviewDocument, buildWeekFileName, buildWeekLabel, buildWeekId,
  buildRangeLabel, buildRangeFileName, buildRangeId,
} from '../lib/reviewer.js';
import { formatReviewTerminal } from '../lib/formatter.js';

interface ReviewOptions {
  lastWeek?: boolean;
  open?: boolean;
  days?: number;
  weeks?: number;
}

export async function runReview(options: ReviewOptions): Promise<void> {
  if (!isInitialized()) {
    console.error(chalk.red('✗') + ' friclog not initialized. Run: fric init');
    process.exit(1);
  }

  const config = loadConfig();
  const now = new Date();
  let entries;
  let reviewLabel: string;
  let fileName: string;
  let reviewId: string;

  if (options.days) {
    const from = new Date();
    from.setDate(from.getDate() - options.days);
    entries = await readLastNDaysEntries(config, options.days);
    const suffix = `${options.days}d`;
    reviewLabel = buildRangeLabel(from, now, options.days, 'day');
    fileName = buildRangeFileName(now, suffix);
    reviewId = buildRangeId(now, suffix);
  } else if (options.weeks) {
    const from = new Date();
    from.setDate(from.getDate() - options.weeks * 7);
    entries = await readLastNWeeksEntries(config, options.weeks);
    const suffix = `${options.weeks}w`;
    reviewLabel = buildRangeLabel(from, now, options.weeks, 'week');
    fileName = buildRangeFileName(now, suffix);
    reviewId = buildRangeId(now, suffix);
  } else {
    const refDate = options.lastWeek
      ? (() => { const d = new Date(); d.setDate(d.getDate() - 7); return d; })()
      : now;
    entries = options.lastWeek ? await readLastWeekEntries(config) : await readWeekEntries(config);
    reviewLabel = buildWeekLabel(refDate);
    fileName = buildWeekFileName(refDate);
    reviewId = buildWeekId(refDate);
  }

  if (entries.length === 0) {
    console.log(chalk.dim('\n  No entries found for this period.'));
    return;
  }

  const reviewDoc = buildReviewDocument(entries, now, options.days || options.weeks ? { label: reviewLabel, id: reviewId } : undefined);
  const savedPath = writeReview(reviewDoc, fileName, config);
  const relPath = savedPath.replace(process.env.HOME ?? '', '~');

  console.log(formatReviewTerminal(entries, reviewLabel));
  console.log(chalk.green('✓') + chalk.dim(` Review written → ${relPath}`));

  if (options.open) {
    openInObsidian(config, reviewId);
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
