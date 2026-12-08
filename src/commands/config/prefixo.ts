import { PermissionFlagsBits } from 'discord.js';
import { DEFAULT_PREFIX } from '../../config.js';
import { MAX_PREFIX_LENGTH, setGuildPrefix } from '../../services/guildSettings.js';
import { defineCommand } from '../types.js';

const RESET_WORDS = new Set(['padrao', 'padrão', 'reset']);
const VALID_PREFIX = new RegExp(`^[^\\s\`]{1,${MAX_PREFIX_LENGTH}}$`);

export default defineCommand({
  name: 'prefixo',
  aliases: ['prefix'],
  description: 'Mostra ou altera o prefixo dos comandos de texto neste servidor',
  category: 'Configuração',
  guildOnly: true,
  memberPermissions: PermissionFlagsBits.ManageGuild,
  options: [
    {
      type: 'string',
      name: 'novo',
      description: `Novo prefixo (até ${MAX_PREFIX_LENGTH} caracteres) ou "padrao" para restaurar`,
      maxLength: 10,
    },
  ],
  async execute(ctx, args) {
    const guild = ctx.requireGuild();
    const novo = args.string('novo')?.trim();

    if (!novo) {
      await ctx.reply(`O prefixo deste servidor é \`${ctx.prefix}\`.`);
      return;
    }

    if (RESET_WORDS.has(novo.toLowerCase())) {
      await setGuildPrefix(guild.id, null);
      await ctx.reply(`Prefixo restaurado para o padrão: \`${DEFAULT_PREFIX}\``);
      return;
    }

    if (!VALID_PREFIX.test(novo)) {
      await ctx.reply({
        content: `Prefixo inválido: use de 1 a ${MAX_PREFIX_LENGTH} caracteres, sem espaços nem crases.`,
        ephemeral: true,
      });
      return;
    }

    await setGuildPrefix(guild.id, novo);
    await ctx.reply(`Prefixo alterado para \`${novo}\`. Exemplo: \`${novo}ajuda\``);
  },
});
