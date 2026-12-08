import { baseEmbed } from '../../lib/embeds.js';
import { allCommands } from '../registry.js';
import { type Category, defineCommand } from '../types.js';

const MAX_FIELD_LENGTH = 1024;

export default defineCommand({
  name: 'ajuda',
  aliases: ['help'],
  description: 'Mostra essa tela',
  category: 'Básicos',
  async execute(ctx) {
    const bot = ctx.client.user;
    const embed = baseEmbed()
      .setTitle('Ajuda')
      .setDescription('Vamos ver do que o bot é capaz?')
      .setAuthor({ name: bot.username, iconURL: bot.displayAvatarURL() });

    const byCategory = new Map<Category, string[]>();
    for (const command of allCommands()) {
      if (command.hidden) continue;
      const aliases = command.aliases?.length ? ` [${command.aliases.join(', ')}]` : '';
      const lines = byCategory.get(command.category) ?? [];
      lines.push(`**${ctx.prefix}${command.name}**${aliases}\n${command.description}`);
      byCategory.set(command.category, lines);
    }

    for (const [category, lines] of byCategory) {
      embed.addFields({ name: `----- ${category} -----`, value: lines.join('\n').slice(0, MAX_FIELD_LENGTH) });
    }

    embed.setFooter({
      text: `Todos os comandos também funcionam com / • Solicitado por ${ctx.displayName}`,
      iconURL: ctx.avatarURL,
    });
    await ctx.reply({ embeds: [embed] });
  },
});
