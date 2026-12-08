import { type Client, Events, type Message } from 'discord.js';
import { CommandContext } from '../commands/context.js';
import { argsFromMessage } from '../commands/parser.js';
import { findCommand } from '../commands/registry.js';
import { runCommand } from '../commands/runner.js';
import { DEFAULT_PREFIX } from '../config.js';
import { createLogger } from '../lib/logger.js';
import { getGuildPrefix } from '../services/guildSettings.js';

const log = createLogger('messages');

/** Retorna o texto depois do prefixo (ou da menção ao bot), ou null se não for um comando. */
function stripPrefix(content: string, prefix: string, botId: string): string | null {
  if (content.startsWith(prefix)) return content.slice(prefix.length);
  const mention = new RegExp(`^<@!?${botId}>\\s*`).exec(content);
  return mention ? content.slice(mention[0].length) : null;
}

async function handleMessage(message: Message): Promise<void> {
  if (message.author.bot || !message.content) return;

  const botId = message.client.user.id;
  const prefix = message.guildId ? await getGuildPrefix(message.guildId) : DEFAULT_PREFIX;

  // Só a menção ao bot: lembra qual é o prefixo (útil quando o servidor trocou o padrão)
  if (new RegExp(`^<@!?${botId}>$`).test(message.content.trim())) {
    await message.reply({ content: `Meu prefixo aqui é \`${prefix}\`. Use \`/ajuda\` ou \`${prefix}ajuda\`.` });
    return;
  }

  const body = stripPrefix(message.content, prefix, botId);
  if (body === null) return;

  const [, name = '', rawArgs = ''] = /^(\S+)\s*([\s\S]*)$/.exec(body) ?? [];
  const command = findCommand(name);
  if (!command) return;

  const ctx = CommandContext.fromMessage(message, prefix);
  await runCommand(command, ctx, () => argsFromMessage(command, message, rawArgs, prefix));
}

export function registerMessageEvents(client: Client): void {
  client.on(Events.MessageCreate, (message) => {
    handleMessage(message).catch((error: unknown) => log.error('Erro ao tratar mensagem', error));
  });
}
