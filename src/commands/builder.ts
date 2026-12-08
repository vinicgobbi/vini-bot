import {
  InteractionContextType,
  PermissionsBitField,
  type RESTPostAPIChatInputApplicationCommandsJSONBody,
  SlashCommandBuilder,
} from 'discord.js';
import type { Command } from './types.js';

/** Converte a definição de um comando no formato que a API do Discord espera. */
export function toSlashCommandJSON(command: Command): RESTPostAPIChatInputApplicationCommandsJSONBody {
  const builder = new SlashCommandBuilder().setName(command.name).setDescription(command.description);

  if (command.memberPermissions) {
    builder.setDefaultMemberPermissions(PermissionsBitField.resolve(command.memberPermissions));
  }
  if (command.guildOnly) builder.setContexts(InteractionContextType.Guild);

  for (const option of command.options ?? []) {
    if (option.type === 'user') {
      builder.addUserOption((o) =>
        o
          .setName(option.name)
          .setDescription(option.description)
          .setRequired(option.required ?? false),
      );
      continue;
    }

    builder.addStringOption((o) => {
      o.setName(option.name)
        .setDescription(option.description)
        .setRequired(option.required ?? false);
      if (option.autocomplete) o.setAutocomplete(true);
      if (option.maxLength) o.setMaxLength(option.maxLength);
      return o;
    });
  }

  return builder.toJSON();
}

/** Exemplo de uso no modo prefixo, ex.: `!repo <repositorio> [nome]`. */
export function usage(command: Command, prefix: string): string {
  const options = (command.options ?? []).map((o) => (o.required ? `<${o.name}>` : `[${o.name}]`));
  return [`${prefix}${command.name}`, ...options].join(' ');
}
