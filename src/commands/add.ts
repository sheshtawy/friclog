import { spawnSync } from 'node:child_process';
import { writeFileSync, readFileSync, unlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import chalk from 'chalk';
import { format } from 'date-fns';
import { loadConfig, isInitialized } from '../lib/config.js';
import { buildEntry } from '../lib/entry.js';
import { writeEntry } from '../lib/storage.js';
import type { EntryType, Severity, Category } from '../lib/types.js';
import { colorType } from '../lib/formatter.js';

interface AddOptions {
  severity?: Severity;
  category?: Category;
}

export async function runAdd(type: EntryType, text: string | undefined, options: AddOptions): Promise<void> {
  if (!isInitialized()) {
    console.error(chalk.red('✗') + ' friclog not initialized. Run: fric init');
    process.exit(1);
  }

  const config = loadConfig();
  let body: string;

  if (text) {
    body = text;
  } else {
    body = openEditor(config.editor, type);
    if (!body.trim()) {
      console.log(chalk.dim('Nothing saved (empty entry).'));
      return;
    }
  }

  const entry = buildEntry(type, body, {
    severity: options.severity,
    category: options.category,
  });

  const filePath = await writeEntry(entry, config);
  const relPath = filePath.replace(process.env.HOME ?? '', '~');

  console.log(
    colorType(type) + chalk.dim(` · ${entry.category} · `) + entry.body.slice(0, 60) +
    (entry.body.length > 60 ? '…' : '')
  );
  console.log(chalk.dim(`  saved → ${relPath}`));
}

function openEditor(editor: string, type: EntryType): string {
  const timestamp = format(new Date(), 'yyyy-MM-dd HH:mm');
  const template = `---
date: ${timestamp}
type: ${type}
---

`;
  const tmpFile = join(tmpdir(), `fric-${Date.now()}.md`);
  writeFileSync(tmpFile, template, 'utf8');

  const result = spawnSync(editor, [tmpFile], { stdio: 'inherit' });
  if (result.error) {
    console.error(chalk.red(`Failed to open editor '${editor}': ${result.error.message}`));
    process.exit(1);
  }

  const content = readFileSync(tmpFile, 'utf8');
  unlinkSync(tmpFile);

  // Strip the template header — extract just the body below the last ---
  const parts = content.split(/^---$/m);
  return parts.length >= 3 ? parts.slice(2).join('---').trim() : content.trim();
}
