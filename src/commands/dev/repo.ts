import { time } from 'discord.js';
import { baseEmbed, requestedBy } from '../../lib/embeds.js';
import { GITHUB_REPO_PATTERN, GITHUB_USER_PATTERN, getGithubRepo } from '../../lib/github.js';
import { defineCommand } from '../types.js';

export default defineCommand({
  name: 'repo',
  aliases: ['repos'],
  description: 'Procura informações de um repositório do GitHub',
  category: 'Dev',
  options: [
    { type: 'string', name: 'repositorio', description: 'dono/repo, ou só o dono', required: true },
    { type: 'string', name: 'nome', description: 'Nome do repo (se não usou dono/repo)' },
  ],
  async execute(ctx, args) {
    const repositorio = args.requiredString('repositorio');
    const nome = args.string('nome');
    const [dono, repo, ...sobra] = nome === undefined ? repositorio.split('/') : [repositorio, nome];

    if (!dono || !repo || sobra.length > 0 || !GITHUB_USER_PATTERN.test(dono) || !GITHUB_REPO_PATTERN.test(repo)) {
      await ctx.reply({ content: 'Use o formato `<usuario> <repo>` ou `<usuario>/<repo>`.', ephemeral: true });
      return;
    }

    await ctx.deferReply();
    const dados = await getGithubRepo(dono, repo);

    const embed = baseEmbed()
      .setTitle(dados.full_name)
      .setURL(dados.html_url)
      .setDescription(dados.description || '*Sem descrição*')
      .setThumbnail(dados.owner.avatar_url)
      .addFields(
        { name: 'Linguagem principal', value: dados.language || '—', inline: true },
        { name: 'Estrelas', value: String(dados.stargazers_count), inline: true },
        { name: 'Forks', value: String(dados.forks_count), inline: true },
        { name: 'Issues abertas', value: String(dados.open_issues_count), inline: true },
        { name: 'É um fork?', value: dados.fork ? 'Sim' : 'Não', inline: true },
        { name: 'Atualizado', value: time(new Date(dados.pushed_at), 'R'), inline: true },
      )
      .setFooter(requestedBy(ctx));
    await ctx.reply({ embeds: [embed] });
  },
});
