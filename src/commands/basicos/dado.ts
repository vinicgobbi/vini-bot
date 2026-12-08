import { randomInt } from 'node:crypto';
import { defineCommand } from '../types.js';

export default defineCommand({
  name: 'dado',
  aliases: ['dados'],
  description: 'Que tal testar sua sorte jogando os dados?',
  category: 'Básicos',
  async execute(ctx) {
    await ctx.reply(`🎲 O dado caiu no número **${randomInt(1, 7)}**`);
  },
});
