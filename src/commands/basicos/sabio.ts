import { randomInt } from 'node:crypto';
import { defineCommand } from '../types.js';

const RESPOSTAS = [
  'Sim',
  'Não',
  'Talvez',
  'Claro que sim',
  'Claro que não',
  'Boa pergunta',
  'Obviamente não',
  'Obviamente sim',
  'Claramente sim',
  'Claramente não',
  'Me poupe',
  'Mano, me deixa quieto',
  'Me recuso a responder',
] as const;

export default defineCommand({
  name: 'sabio',
  aliases: ['genio', 'pergunta'],
  description: 'Pergunte ao sábio que ele te dará uma resposta',
  category: 'Básicos',
  options: [
    { type: 'string', name: 'pergunta', description: 'Sua pergunta (termine com ?)', required: true, rest: true },
  ],
  async execute(ctx, args) {
    const pergunta = args.requiredString('pergunta').trim();
    if (!pergunta.endsWith('?')) {
      await ctx.reply({ content: 'Faça uma pergunta por favor! (termine com `?`)', ephemeral: true });
      return;
    }
    await ctx.reply(`> ${pergunta}\n${RESPOSTAS[randomInt(RESPOSTAS.length)]}`);
  },
});
