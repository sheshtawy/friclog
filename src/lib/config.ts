import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, basename } from 'node:path';
import { homedir } from 'node:os';
import type { Config } from './types.js';

const DEFAULT_VAULT = join(homedir(), 'friclog');
const CONFIG_FILE = join(DEFAULT_VAULT, '.config.json');

export function defaultConfig(): Config {
  return {
    vaultPath: DEFAULT_VAULT,
    editor: process.env.EDITOR ?? process.env.VISUAL ?? 'vi',
  };
}

export function loadConfig(): Config {
  if (!existsSync(CONFIG_FILE)) {
    return defaultConfig();
  }
  try {
    const raw = readFileSync(CONFIG_FILE, 'utf8');
    return { ...defaultConfig(), ...JSON.parse(raw) };
  } catch {
    return defaultConfig();
  }
}

export function saveConfig(config: Config): void {
  if (!existsSync(DEFAULT_VAULT)) {
    mkdirSync(DEFAULT_VAULT, { recursive: true });
  }
  writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2) + '\n', 'utf8');
}

export function isInitialized(): boolean {
  return existsSync(join(DEFAULT_VAULT, 'entries'));
}

export function entriesDir(config: Config): string {
  return join(config.vaultPath, 'entries');
}

export function reviewsDir(config: Config): string {
  return join(config.vaultPath, 'reviews');
}

export function vaultName(config: Config): string {
  return basename(config.vaultPath);
}
