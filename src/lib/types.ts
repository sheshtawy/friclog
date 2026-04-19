export type EntryType = 'friction' | 'idea' | 'problem' | 'win';
export type Category = 'tooling' | 'process' | 'cognitive' | 'communication' | 'environment' | 'general';
export type Severity = 'low' | 'medium' | 'high';

export interface Entry {
  date: string;
  type: EntryType;
  category: Category;
  severity: Severity;
  tags: string[];
  body: string;
  filePath?: string;
}

export interface Config {
  vaultPath: string;
  editor: string;
}

export const TYPE_ALIASES: Record<string, EntryType> = {
  f: 'friction',
  friction: 'friction',
  i: 'idea',
  idea: 'idea',
  p: 'problem',
  problem: 'problem',
  w: 'win',
  win: 'win',
};

export const KNOWN_CATEGORIES: Category[] = [
  'tooling', 'process', 'cognitive', 'communication', 'environment',
];

export const TYPE_COLORS: Record<EntryType, string> = {
  friction: 'red',
  idea: 'green',
  problem: 'yellow',
  win: 'cyan',
};
