import { db } from '../db/index.js';
import { commandLogs } from '../db/schema.js';

export interface CommandUsage {
  command: string;
  userId: string;
  guildId: string | null;
  channelId: string | null;
  source: 'slash' | 'prefix';
  success: boolean;
}

export async function logCommandUsage(usage: CommandUsage): Promise<void> {
  await db.insert(commandLogs).values(usage);
}
