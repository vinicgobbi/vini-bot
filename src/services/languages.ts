import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { count, sql } from 'drizzle-orm';
import { db } from '../db/index.js';
import { languages } from '../db/schema.js';

const DEFAULTS_FILE = fileURLToPath(new URL('../../data/languages.json', import.meta.url));
const CACHE_TTL_MS = 5 * 60_000;
const MAX_AUTOCOMPLETE = 25;

let cache: { expiresAt: number; entries: Map<string, string> } | null = null;

async function allLanguages(): Promise<Map<string, string>> {
  if (cache && cache.expiresAt > Date.now()) return cache.entries;

  const rows = await db.select().from(languages).orderBy(languages.name);
  cache = { expiresAt: Date.now() + CACHE_TTL_MS, entries: new Map(rows.map((row) => [row.name, row.url])) };
  return cache.entries;
}

export async function findLanguageUrl(name: string): Promise<string | undefined> {
  return (await allLanguages()).get(name.trim().toLowerCase());
}

export async function searchLanguages(query: string): Promise<string[]> {
  const search = query.trim().toLowerCase();
  return [...(await allLanguages()).keys()].filter((name) => name.includes(search)).slice(0, MAX_AUTOCOMPLETE);
}

/** Lista padrão de linguagens, versionada em data/languages.json. */
export function readDefaultLanguages(): Record<string, string> {
  return JSON.parse(readFileSync(DEFAULTS_FILE, 'utf8')) as Record<string, string>;
}

export async function upsertLanguages(entries: Record<string, string>): Promise<number> {
  const rows = Object.entries(entries).map(([name, url]) => ({ name: name.toLowerCase(), url }));
  if (rows.length === 0) return 0;

  await db
    .insert(languages)
    .values(rows)
    .onDuplicateKeyUpdate({ set: { url: sql`values(${languages.url})` } });
  cache = null;
  return rows.length;
}

/** Popula a tabela na primeira execução, para o /docs funcionar sem passo manual. */
export async function seedLanguagesIfEmpty(): Promise<number> {
  const [row] = await db.select({ total: count() }).from(languages);
  if (row && row.total > 0) return 0;
  return upsertLanguages(readDefaultLanguages());
}
