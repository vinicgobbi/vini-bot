import type { ChatInputCommandInteraction, Message, User } from 'discord.js';
import { UserError } from '../lib/errors.js';
import { usage } from './builder.js';
import { type Command, CommandArgs } from './types.js';

const MENTION_PATTERN = /^<@!?(\d{17,20})>$/;
const ID_PATTERN = /^\d{17,20}$/;

export function argsFromInteraction(command: Command, interaction: ChatInputCommandInteraction): CommandArgs {
  const values = new Map<string, string | User>();
  for (const option of command.options ?? []) {
    const value =
      option.type === 'user' ? interaction.options.getUser(option.name) : interaction.options.getString(option.name);
    if (value !== null) values.set(option.name, value);
  }
  return new CommandArgs(values);
}

/** Lê os argumentos de um comando de prefixo, na ordem em que foram declarados. */
export async function argsFromMessage(
  command: Command,
  message: Message,
  rawArgs: string,
  prefix: string,
): Promise<CommandArgs> {
  const values = new Map<string, string | User>();
  let remaining = rawArgs.trim();

  for (const option of command.options ?? []) {
    let token: string;
    if (option.type === 'string' && option.rest) {
      token = remaining;
      remaining = '';
    } else {
      const match = /^(\S+)\s*([\s\S]*)$/.exec(remaining);
      token = match?.[1] ?? '';
      remaining = match?.[2] ?? '';
    }

    if (!token) {
      if (option.required) {
        throw new UserError(`Faltou o argumento \`${option.name}\`. Uso: \`${usage(command, prefix)}\``);
      }
      continue;
    }

    if (option.type === 'user') {
      const user = await resolveUser(message, token);
      if (!user) throw new UserError('Não encontrei esse usuário.');
      values.set(option.name, user);
    } else {
      values.set(option.name, token);
    }
  }

  return new CommandArgs(values);
}

/** Aceita menção, ID ou nome (usuário/apelido) de um membro do servidor. */
async function resolveUser(message: Message, token: string): Promise<User | null> {
  const id = MENTION_PATTERN.exec(token)?.[1] ?? (ID_PATTERN.test(token) ? token : undefined);
  if (id) return message.client.users.fetch(id).catch(() => null);

  const { guild } = message;
  if (!guild) return null;

  const name = token.toLowerCase();
  const cached = guild.members.cache.find(
    (m) => m.user.username.toLowerCase() === name || m.displayName.toLowerCase() === name,
  );
  if (cached) return cached.user;

  const found = await guild.members.search({ query: token, limit: 1 }).catch(() => null);
  return found?.first()?.user ?? null;
}
