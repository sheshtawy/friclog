import matter from 'gray-matter';
import { format } from 'date-fns';
import type { Entry, Category, EntryType, Severity } from './types.js';
import { KNOWN_CATEGORIES } from './types.js';

export function parseHashtags(text: string): { body: string; category: Category; tags: string[] } {
  const tagPattern = /#(\w+)/g;
  const tags: string[] = [];
  let category: Category = 'general';

  const body = text.replace(tagPattern, (_, word) => {
    const lower = word.toLowerCase() as Category;
    if (KNOWN_CATEGORIES.includes(lower)) {
      category = lower;
    } else {
      tags.push(lower);
    }
    return '';
  }).replace(/\s{2,}/g, ' ').trim();

  return { body, category, tags };
}

export function serializeEntry(entry: Entry): string {
  const { body, ...frontmatter } = entry;
  const { filePath: _fp, ...data } = frontmatter;
  return matter.stringify(body, data);
}

export function parseEntryFile(content: string, filePath: string): Entry {
  const { data, content: body } = matter(content);
  return {
    date: data['date'] ?? '',
    type: (data['type'] as EntryType) ?? 'friction',
    category: (data['category'] as Category) ?? 'general',
    severity: (data['severity'] as Severity) ?? 'medium',
    tags: (data['tags'] as string[]) ?? [],
    body: body.trim(),
    filePath,
  };
}

export function buildEntry(
  type: EntryType,
  rawText: string,
  overrides: Partial<Pick<Entry, 'severity' | 'category' | 'tags'>> = {}
): Entry {
  const now = new Date();
  const { body, category, tags } = parseHashtags(rawText);
  return {
    date: now.toISOString(),
    type,
    category: overrides.category ?? category,
    severity: overrides.severity ?? 'medium',
    tags: [...tags, ...(overrides.tags ?? [])],
    body,
  };
}

export function entryFileName(entry: Entry): string {
  const d = new Date(entry.date);
  const dateStr = format(d, 'yyyy-MM-dd-HHmmss');
  return `${dateStr}-${entry.type}.md`;
}
