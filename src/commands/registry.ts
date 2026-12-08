import type { Command } from './types.js';

const byName = new Map<string, Command>();
const byAlias = new Map<string, Command>();

export function registerCommands(commands: Command[]): void {
  for (const command of commands) {
    for (const key of [command.name, ...(command.aliases ?? [])]) {
      if (byName.has(key) || byAlias.has(key)) throw new Error(`Comando ou alias duplicado: ${key}`);
    }
    byName.set(command.name, command);
    for (const alias of command.aliases ?? []) byAlias.set(alias, command);
  }
}

export function findCommand(name: string): Command | undefined {
  const key = name.toLowerCase();
  return byName.get(key) ?? byAlias.get(key);
}

export function allCommands(): Command[] {
  return [...byName.values()];
}

export function slashCommands(): Command[] {
  return allCommands().filter((command) => command.slash !== false);
}
