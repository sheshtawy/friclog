import { mkdirSync, existsSync, appendFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';
import chalk from 'chalk';
import { loadConfig, saveConfig, entriesDir, reviewsDir } from '../lib/config.js';

interface InitOptions {
  completion?: boolean;
}

export function runInit(options: InitOptions): void {
  const config = loadConfig();

  mkdirSync(entriesDir(config), { recursive: true });
  mkdirSync(reviewsDir(config), { recursive: true });
  saveConfig(config);

  console.log(chalk.green('✓') + ` Initialized friclog vault at ${chalk.bold(config.vaultPath)}`);
  console.log(chalk.dim(`  entries/ → ${entriesDir(config)}`));
  console.log(chalk.dim(`  reviews/ → ${reviewsDir(config)}`));

  if (options.completion) {
    installCompletion();
  } else {
    console.log('\n' + chalk.dim('Tip: run `fric init --completion` to enable shell auto-complete.'));
  }

  console.log(chalk.dim('\nObsidian: open ~/friclog as a vault. Install Dataview for:'));
  console.log(chalk.dim('  TABLE type, category FROM "entries" WHERE type = "friction" SORT date DESC'));
}

export function runConfig(): void {
  const config = loadConfig();
  console.log(chalk.bold('Current config:'));
  console.log(`  vaultPath : ${config.vaultPath}`);
  console.log(`  editor    : ${config.editor}`);
}

function installCompletion(): void {
  const shell = process.env.SHELL ?? '';
  let rcFile: string | null = null;

  if (shell.includes('zsh')) rcFile = join(homedir(), '.zshrc');
  else if (shell.includes('bash')) rcFile = join(homedir(), '.bashrc');
  else if (shell.includes('fish')) rcFile = join(homedir(), '.config', 'fish', 'config.fish');

  const sourceLine = '. <(fric completion)';

  if (!rcFile) {
    console.log('\n' + chalk.yellow('⚠') + ' Could not detect shell. Add this manually to your shell rc:');
    console.log('  ' + chalk.cyan(sourceLine));
    return;
  }

  const rcContent = existsSync(rcFile) ? readFileSync(rcFile, 'utf8') : '';

  if (rcContent.includes('fric completion')) {
    console.log(chalk.green('✓') + ' Shell completion already configured.');
    return;
  }

  appendFileSync(rcFile, `\n# friclog completion\n${sourceLine}\n`);
  console.log(chalk.green('✓') + ` Shell completion added to ${rcFile}`);
  console.log(chalk.dim('  Restart your shell or run: ') + chalk.cyan(`source ${rcFile}`));
}
