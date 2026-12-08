import './env.js';
import { Client, GatewayIntentBits, Partials } from 'discord.js';
import { loadCommands } from './commands/index.js';
import { discordToken } from './config.js';
import { closeDb, runMigrations } from './db/index.js';
import { registerInteractionEvents } from './events/interactionCreate.js';
import { registerLifecycleEvents } from './events/lifecycle.js';
import { registerMessageEvents } from './events/messageCreate.js';
import { createLogger } from './lib/logger.js';
import { seedLanguagesIfEmpty } from './services/languages.js';

const log = createLogger('bot');

async function main(): Promise<void> {
  const token = discordToken();

  await runMigrations();
  log.info('Banco de dados pronto');
  const seeded = await seedLanguagesIfEmpty();
  if (seeded > 0) log.info(`${seeded} linguagens inseridas no banco`);

  loadCommands();

  const client = new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMessages,
      GatewayIntentBits.DirectMessages,
      GatewayIntentBits.MessageContent,
    ],
    // Necessário para receber mensagens em DM
    partials: [Partials.Channel],
    allowedMentions: { parse: ['users'], repliedUser: false },
  });

  registerLifecycleEvents(client);
  registerInteractionEvents(client);
  registerMessageEvents(client);

  const shutdown = async (signal: string) => {
    log.info(`${signal} recebido, desligando...`);
    await client.destroy();
    await closeDb();
    process.exit(0);
  };
  process.once('SIGINT', () => void shutdown('SIGINT'));
  process.once('SIGTERM', () => void shutdown('SIGTERM'));

  await client.login(token);
}

main().catch(async (error: unknown) => {
  log.error('Falha ao iniciar o bot', error);
  await closeDb().catch(() => undefined);
  process.exit(1);
});
