import { BOT_REPO_URL } from '../../config.js';
import { findLanguageUrl, searchLanguages } from '../../services/languages.js';
import { defineCommand } from '../types.js';

export default defineCommand({
  name: 'docs',
  description: 'Aprenda a programar usando a documentação oficial da linguagem',
  category: 'Dev',
  options: [
    {
      type: 'string',
      name: 'linguagem',
      description: 'Linguagem ou framework',
      required: true,
      rest: true,
      autocomplete: true,
    },
  ],
  async execute(ctx, args) {
    const linguagem = args.requiredString('linguagem').trim().toLowerCase();
    const url = await findLanguageUrl(linguagem);

    if (url) {
      await ctx.reply(`Estude **${linguagem}** pela documentação oficial: ${url}`);
      return;
    }
    await ctx.reply({
      content:
        `Linguagem **${linguagem}** não encontrada, ela pode ser adicionada no futuro!\n` +
        `Se quiser, colabore adicionando novas linguagens aqui: <${BOT_REPO_URL}>`,
      ephemeral: true,
    });
  },
  async autocomplete(_interaction, focused) {
    return (await searchLanguages(focused)).map((name) => ({ name, value: name }));
  },
});
