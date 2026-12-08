import { type Client, Events } from 'discord.js';
import { createLogger } from '../lib/logger.js';
import { syncSlashCommands } from '../services/commandSync.js';
import { forgetGuild } from '../services/guildSettings.js';

const log = createLogger('bot');

export function registerLifecycleEvents(client: Client): void {
  client.once(Events.ClientReady, async (ready) => {
    log.info(`Logado como ${ready.user.tag} (ID: ${ready.user.id})`);
    try {
      await syncSlashCommands(ready);
    } catch (error) {
      log.error('Falha ao sincronizar os slash commands, use !sync para tentar de novo', error);
    }
  });

  client.on(Events.GuildDelete, (guild) => forgetGuild(guild.id));
  client.on(Events.Error, (error) => log.error('Erro no cliente do Discord', error));
}
