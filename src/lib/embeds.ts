import { EmbedBuilder } from 'discord.js';
import type { CommandContext } from '../commands/context.js';
import { EMBED_COLOR } from '../config.js';

export function baseEmbed(): EmbedBuilder {
  return new EmbedBuilder().setColor(EMBED_COLOR);
}

export function requestedBy(ctx: CommandContext) {
  return { text: `Solicitado por ${ctx.displayName}`, iconURL: ctx.avatarURL };
}
