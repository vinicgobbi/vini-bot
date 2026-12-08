import type {
  ApplicationCommandOptionChoiceData,
  AutocompleteInteraction,
  PermissionResolvable,
  User,
} from 'discord.js';
import type { CommandContext } from './context.js';

export type Category = 'Básicos' | 'Dev' | 'Configuração';

interface BaseOption {
  name: string;
  description: string;
  required?: boolean;
}

export interface StringOption extends BaseOption {
  type: 'string';
  /** No modo prefixo, consome todo o resto da mensagem (ex.: uma pergunta com espaços). */
  rest?: boolean;
  autocomplete?: boolean;
  maxLength?: number;
}

export interface UserOption extends BaseOption {
  type: 'user';
}

export type CommandOption = StringOption | UserOption;

export class CommandArgs {
  constructor(private readonly values: ReadonlyMap<string, string | User>) {}

  string(name: string): string | undefined {
    const value = this.values.get(name);
    return typeof value === 'string' ? value : undefined;
  }

  requiredString(name: string): string {
    const value = this.string(name);
    if (value === undefined) throw new Error(`Argumento obrigatório "${name}" ausente`);
    return value;
  }

  user(name: string): User | undefined {
    const value = this.values.get(name);
    return typeof value === 'string' ? undefined : value;
  }
}

export interface Command {
  name: string;
  description: string;
  category: Category;
  aliases?: string[];
  options?: CommandOption[];
  /** Não aparece no /ajuda. */
  hidden?: boolean;
  /** false = só existe como comando de prefixo. Padrão: true. */
  slash?: boolean;
  ownerOnly?: boolean;
  guildOnly?: boolean;
  memberPermissions?: PermissionResolvable;
  execute(ctx: CommandContext, args: CommandArgs): Promise<void>;
  autocomplete?(
    interaction: AutocompleteInteraction,
    focused: string,
  ): Promise<ApplicationCommandOptionChoiceData<string>[]>;
}

export function defineCommand(command: Command): Command {
  return command;
}
