import { sql } from 'drizzle-orm';
import { bigint, boolean, customType, datetime, index, mysqlEnum, mysqlTable, varchar } from 'drizzle-orm/mysql-core';

/**
 * IDs do Discord (snowflakes): BIGINT UNSIGNED no banco e string no código,
 * porque passam de 2^53 e perderiam precisão como number.
 */
const snowflake = customType<{ data: string; driverData: string | number | bigint }>({
  dataType: () => 'bigint unsigned',
  fromDriver: (value) => String(value),
});

// DATETIME em vez de TIMESTAMP: TIMESTAMP no MySQL só vai até 2038-01-19.
const createdAt = () =>
  datetime('created_at')
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`);
const updatedAt = () =>
  datetime('updated_at')
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`)
    .$onUpdate(() => new Date());

/** Links de documentação usados pelo comando /docs. */
export const languages = mysqlTable('languages', {
  name: varchar('name', { length: 50 }).primaryKey(),
  url: varchar('url', { length: 255 }).notNull(),
  createdAt: createdAt(),
});

/** Estado interno do bot em formato chave/valor (ex.: hash dos slash commands). */
export const botState = mysqlTable('bot_state', {
  name: varchar('name', { length: 64 }).primaryKey(),
  value: varchar('value', { length: 255 }).notNull(),
  updatedAt: updatedAt(),
});

/** Configurações por servidor. */
export const guildSettings = mysqlTable('guild_settings', {
  guildId: snowflake('guild_id').primaryKey(),
  prefix: varchar('prefix', { length: 5 }),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

/** Histórico de uso dos comandos. */
export const commandLogs = mysqlTable(
  'command_logs',
  {
    id: bigint('id', { mode: 'number', unsigned: true }).autoincrement().primaryKey(),
    command: varchar('command', { length: 32 }).notNull(),
    userId: snowflake('user_id').notNull(),
    guildId: snowflake('guild_id'),
    channelId: snowflake('channel_id'),
    source: mysqlEnum('source', ['slash', 'prefix']).notNull(),
    success: boolean('success').notNull(),
    createdAt: createdAt(),
  },
  (table) => [
    index('command_logs_command_idx').on(table.command),
    index('command_logs_user_idx').on(table.userId),
    index('command_logs_created_at_idx').on(table.createdAt),
  ],
);
