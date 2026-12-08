import { eq, sql } from 'drizzle-orm';
import { db } from '../db/index.js';
import { botState } from '../db/schema.js';

export async function getState(name: string): Promise<string | undefined> {
  const [row] = await db.select({ value: botState.value }).from(botState).where(eq(botState.name, name)).limit(1);
  return row?.value;
}

export async function setState(name: string, value: string): Promise<void> {
  await db
    .insert(botState)
    .values({ name, value })
    .onDuplicateKeyUpdate({ set: { value, updatedAt: sql`CURRENT_TIMESTAMP` } });
}
