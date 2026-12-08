import { defineCommand } from '../types.js';

export default defineCommand({
  name: 'ola',
  description: 'Nada melhor que um cumprimento a qualquer hora do dia, certo?',
  category: 'Básicos',
  async execute(ctx) {
    await ctx.reply(`Olá do ${ctx.client.user.username} 👋`);
  },
});
