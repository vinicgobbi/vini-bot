import { time } from 'discord.js';
import { baseEmbed, requestedBy } from '../../lib/embeds.js';
import { GITHUB_USER_PATTERN, getGithubUser } from '../../lib/github.js';
import { defineCommand } from '../types.js';

export default defineCommand({
  name: 'github',
  aliases: ['git'],
  description: 'Procura informações de um perfil no GitHub',
  category: 'Dev',
  options: [{ type: 'string', name: 'usuario', description: 'Nome de usuário no GitHub', required: true }],
  async execute(ctx, args) {
    const usuario = args.requiredString('usuario');
    if (!GITHUB_USER_PATTERN.test(usuario)) {
      await ctx.reply({ content: 'Nome de usuário do GitHub inválido.', ephemeral: true });
      return;
    }

    await ctx.deferReply();
    const dados = await getGithubUser(usuario);

    const embed = baseEmbed()
      .setTitle(dados.name || dados.login)
      .setURL(dados.html_url)
      .setDescription(dados.bio || '*Sem bio*')
      .setThumbnail(dados.avatar_url)
      .addFields(
        { name: 'Usuário', value: dados.login, inline: true },
        { name: 'Repositórios', value: String(dados.public_repos), inline: true },
        { name: 'Gists', value: String(dados.public_gists), inline: true },
        { name: 'Seguidores', value: String(dados.followers), inline: true },
        { name: 'Seguindo', value: String(dados.following), inline: true },
        { name: 'Criado em', value: time(new Date(dados.created_at), 'D'), inline: true },
      )
      .setFooter(requestedBy(ctx));
    await ctx.reply({ embeds: [embed] });
  },
});
