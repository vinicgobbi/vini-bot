import { eq, sql } from 'drizzle-orm';
import { DEFAULT_PREFIX } from '../config.js';
import { db } from '../db/index.js';
import { guildSettings } from '../db/schema.js';

export const MAX_PREFIX_LENGTH = 5;

// Cache em memória: evita uma consulta ao banco a cada mensagem recebida.
// null = servidor sem prefixo customizado.
const prefixCache = new Map<string, string | null>();

export async function getGuildPrefix(guildId: string): Promise<string> {
  if (!prefixCache.has(guildId)) {
    const [row] = await db
      .select({ prefix: guildSettings.prefix })
      .from(guildSettings)
      .where(eq(guildSettings.guildId, guildId))
      .limit(1);
    prefixCache.set(guildId, row?.prefix ?? null);
  }
  return prefixCache.get(guildId) ?? DEFAULT_PREFIX;
}

/** Define o prefixo do servidor; null volta para o padrão. */
export async function setGuildPrefix(guildId: string, prefix: string | null): Promise<void> {
  await db
    .insert(guildSettings)
    .values({ guildId, prefix })
    .onDuplicateKeyUpdate({ set: { prefix, updatedAt: sql`CURRENT_TIMESTAMP` } });
  prefixCache.set(guildId, prefix);
}

export function forgetGuild(guildId: string): void {
  prefixCache.delete(guildId);
}
