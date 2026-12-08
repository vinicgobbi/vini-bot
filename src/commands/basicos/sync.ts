import { syncSlashCommands } from '../../services/commandSync.js';
import { defineCommand } from '../types.js';

export default defineCommand({
  name: 'sync',
  description: 'Força a sincronização dos slash commands com o Discord (só o dono do bot)',
  category: 'Básicos',
  hidden: true,
  slash: false,
  ownerOnly: true,
  async execute(ctx) {
    const synced = await syncSlashCommands(ctx.client, true);
    await ctx.reply(`${synced ?? 0} slash commands sincronizados.`);
  },
});
