import {
  type ChatInputCommandInteraction,
  type Client,
  type EmbedBuilder,
  type Guild,
  GuildMember,
  type Message,
  MessageFlags,
  type PermissionsBitField,
  type User,
} from 'discord.js';
import { UserError } from '../lib/errors.js';

export interface ReplyPayload {
  content?: string;
  embeds?: EmbedBuilder[];
  /** Só tem efeito em slash commands. */
  ephemeral?: boolean;
}

type Source = { kind: 'slash'; interaction: ChatInputCommandInteraction } | { kind: 'prefix'; message: Message };

/**
 * Contexto único para slash commands e comandos de prefixo, assim cada comando
 * é escrito uma vez só (equivalente aos hybrid commands do discord.py).
 */
export class CommandContext {
  private deferredPending = false;

  private constructor(
    private readonly source: Source,
    /** Prefixo de texto do servidor, usado para montar exemplos de uso. */
    readonly prefix: string,
  ) {}

  static fromInteraction(interaction: ChatInputCommandInteraction, prefix: string): CommandContext {
    return new CommandContext({ kind: 'slash', interaction }, prefix);
  }

  static fromMessage(message: Message, prefix: string): CommandContext {
    return new CommandContext({ kind: 'prefix', message }, prefix);
  }

  get kind(): 'slash' | 'prefix' {
    return this.source.kind;
  }

  private get origin(): ChatInputCommandInteraction | Message {
    return this.source.kind === 'slash' ? this.source.interaction : this.source.message;
  }

  get client(): Client<true> {
    return this.origin.client;
  }

  get user(): User {
    return this.source.kind === 'slash' ? this.source.interaction.user : this.source.message.author;
  }

  get member(): GuildMember | null {
    const member = this.origin.member;
    return member instanceof GuildMember ? member : null;
  }

  get guild(): Guild | null {
    return this.origin.guild;
  }

  get channelId(): string | null {
    return this.origin.channelId;
  }

  get memberPermissions(): Readonly<PermissionsBitField> | null {
    return this.source.kind === 'slash'
      ? this.source.interaction.memberPermissions
      : (this.source.message.member?.permissions ?? null);
  }

  get displayName(): string {
    return this.member?.displayName ?? this.user.displayName;
  }

  get avatarURL(): string {
    return this.member?.displayAvatarURL() ?? this.user.displayAvatarURL();
  }

  requireGuild(): Guild {
    if (!this.guild) throw new UserError('Esse comando só funciona em servidores.');
    return this.guild;
  }

  /** Indica que a resposta vai demorar (ex.: chamada a uma API externa). */
  async deferReply(): Promise<void> {
    if (this.source.kind === 'slash') {
      const { interaction } = this.source;
      if (interaction.deferred || interaction.replied) return;
      await interaction.deferReply();
      this.deferredPending = true;
      return;
    }

    const { channel } = this.source.message;
    if ('sendTyping' in channel) await channel.sendTyping();
  }

  async reply(payload: string | ReplyPayload): Promise<void> {
    const { ephemeral = false, ...body } = typeof payload === 'string' ? { content: payload } : payload;

    if (this.source.kind === 'prefix') {
      await this.source.message.reply({ ...body, failIfNotExists: false });
      return;
    }

    const { interaction } = this.source;
    const flags = ephemeral ? MessageFlags.Ephemeral : undefined;

    if (this.deferredPending) {
      this.deferredPending = false;
      if (!ephemeral) {
        await interaction.editReply(body);
        return;
      }
      // A resposta adiada é pública; para responder em privado, remove ela antes.
      await interaction.deleteReply();
      await interaction.followUp({ ...body, flags });
      return;
    }

    if (interaction.replied || interaction.deferred) {
      await interaction.followUp({ ...body, flags });
      return;
    }

    await interaction.reply({ ...body, flags });
  }
}
