import { NetworkError, UserError } from '../lib/errors.js';
import { createLogger } from '../lib/logger.js';
import { isBotOwner } from '../lib/owner.js';
import { logCommandUsage } from '../services/commandLogs.js';
import type { CommandContext } from './context.js';
import type { Command, CommandArgs } from './types.js';

const log = createLogger('commands');

const NO_PERMISSION = 'Você não pode usar esse comando.';
const NETWORK_FAILURE = 'Não consegui falar com o serviço externo agora, tente de novo daqui a pouco.';
const UNEXPECTED_FAILURE = 'Alguma coisa deu errado, mas não se preocupe: meu dono já foi avisado pelo log!';

async function checkAccess(command: Command, ctx: CommandContext): Promise<void> {
  if (command.guildOnly) ctx.requireGuild();
  if (command.ownerOnly && !(await isBotOwner(ctx.client, ctx.user.id))) throw new UserError(NO_PERMISSION);
  if (command.memberPermissions && !ctx.memberPermissions?.has(command.memberPermissions)) {
    throw new UserError(NO_PERMISSION);
  }
}

function friendlyMessage(command: Command, error: unknown): string {
  if (error instanceof UserError) return error.message;
  if (error instanceof NetworkError) {
    log.warn(`Falha de rede em ${command.name}: ${error.message}`, error.cause);
    return NETWORK_FAILURE;
  }
  log.error(`Erro no comando ${command.name}`, error);
  return UNEXPECTED_FAILURE;
}

/** Executa um comando com as verificações, o tratamento de erros e o registro de uso. */
export async function runCommand(
  command: Command,
  ctx: CommandContext,
  parseArgs: () => CommandArgs | Promise<CommandArgs>,
): Promise<void> {
  let success = true;
  try {
    await checkAccess(command, ctx);
    await command.execute(ctx, await parseArgs());
  } catch (error) {
    success = false;
    try {
      await ctx.reply({ content: friendlyMessage(command, error), ephemeral: true });
    } catch (replyError) {
      log.error(`Não foi possível responder ao erro do comando ${command.name}`, replyError);
    }
  }

  logCommandUsage({
    command: command.name,
    userId: ctx.user.id,
    guildId: ctx.guild?.id ?? null,
    channelId: ctx.channelId,
    source: ctx.kind,
    success,
  }).catch((error: unknown) => log.warn('Falha ao registrar o uso do comando', error));
}
