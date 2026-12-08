import { type Client, Team } from 'discord.js';

/** Verifica se o usuário é o dono da aplicação do bot (ou membro do time dono). */
export async function isBotOwner(client: Client<true>, userId: string): Promise<boolean> {
  const application = client.application.owner ? client.application : await client.application.fetch();
  const { owner } = application;
  if (!owner) return false;
  if (owner instanceof Team) return owner.members.has(userId);
  return owner.id === userId;
}
