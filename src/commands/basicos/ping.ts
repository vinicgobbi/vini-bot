import { defineCommand } from '../types.js';

export default defineCommand({
  name: 'ping',
  description: 'O bot está lento para responder? Teste a latência dele',
  category: 'Básicos',
  async execute(ctx) {
    const latency = ctx.client.ws.ping;
    await ctx.reply(latency < 0 ? 'Pong! 🏓 (latência ainda sendo medida)' : `Pong! 🏓 ${Math.round(latency)} ms`);
  },
});
