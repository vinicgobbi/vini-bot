import { baseEmbed, requestedBy } from '../../lib/embeds.js';
import { defineCommand } from '../types.js';

export default defineCommand({
  name: 'avatar',
  description: 'Procurando pelo avatar de alguém? Encontre aqui!',
  category: 'Básicos',
  options: [{ type: 'user', name: 'membro', description: 'De quem é o avatar (padrão: você)' }],
  async execute(ctx, args) {
    const user = args.user('membro') ?? ctx.user;
    // Prefere o perfil de membro do servidor, que pode ter avatar e apelido próprios
    const member = await ctx.guild?.members.fetch(user.id).catch(() => null);
    const name = member?.displayName ?? user.displayName;
    const avatar = member?.displayAvatarURL({ size: 1024 }) ?? user.displayAvatarURL({ size: 1024 });

    const embed = baseEmbed().setTitle(`Avatar de ${name}`).setImage(avatar).setFooter(requestedBy(ctx));
    await ctx.reply({ embeds: [embed] });
  },
});
