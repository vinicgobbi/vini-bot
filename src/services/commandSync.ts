import { createHash } from 'node:crypto';
import type { Client } from 'discord.js';
import { toSlashCommandJSON } from '../commands/builder.js';
import { slashCommands } from '../commands/registry.js';
import { createLogger } from '../lib/logger.js';
import { getState, setState } from './botState.js';

const log = createLogger('sync');
const HASH_KEY = 'slash_commands_hash';

/**
 * Sincroniza os slash commands só quando a definição deles mudou desde a última vez,
 * para não gastar o limite de requisições da API a cada inicialização.
 *
 * Retorna quantos comandos foram sincronizados, ou null se já estavam em dia.
 */
export async function syncSlashCommands(client: Client<true>, force = false): Promise<number | null> {
  const definitions = slashCommands().map(toSlashCommandJSON);
  const hash = createHash('sha256')
    .update(JSON.stringify([client.application.id, definitions]))
    .digest('hex');

  if (!force && (await getState(HASH_KEY)) === hash) {
    log.info('Slash commands já estão sincronizados');
    return null;
  }

  const synced = await client.application.commands.set(definitions);
  await setState(HASH_KEY, hash);
  log.info(`${synced.size} slash commands sincronizados com o Discord`);
  return synced.size;
}
