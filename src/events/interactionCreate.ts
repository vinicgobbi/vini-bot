import { type AutocompleteInteraction, type ChatInputCommandInteraction, type Client, Events } from 'discord.js';
import { CommandContext } from '../commands/context.js';
import { argsFromInteraction } from '../commands/parser.js';
import { findCommand } from '../commands/registry.js';
import { runCommand } from '../commands/runner.js';
import { DEFAULT_PREFIX } from '../config.js';
import { createLogger } from '../lib/logger.js';
import { getGuildPrefix } from '../services/guildSettings.js';

const log = createLogger('interactions');

async function handleChatInput(interaction: ChatInputCommandInteraction): Promise<void> {
  const command = findCommand(interaction.commandName);
  if (!command || command.slash === false) return;

  const prefix = interaction.guildId ? await getGuildPrefix(interaction.guildId) : DEFAULT_PREFIX;
  const ctx = CommandContext.fromInteraction(interaction, prefix);
  await runCommand(command, ctx, () => argsFromInteraction(command, interaction));
}

async function handleAutocomplete(interaction: AutocompleteInteraction): Promise<void> {
  const command = findCommand(interaction.commandName);
  if (!command?.autocomplete) return;

  try {
    await interaction.respond(await command.autocomplete(interaction, interaction.options.getFocused()));
  } catch (error) {
    log.warn(`Falha no autocomplete de ${command.name}`, error);
  }
}

export function registerInteractionEvents(client: Client): void {
  client.on(Events.InteractionCreate, (interaction) => {
    const handler = interaction.isChatInputCommand()
      ? handleChatInput(interaction)
      : interaction.isAutocomplete()
        ? handleAutocomplete(interaction)
        : undefined;
    handler?.catch((error: unknown) => log.error('Erro ao tratar interação', error));
  });
}
