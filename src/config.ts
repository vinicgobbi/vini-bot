import { optionalEnv, requireEnv } from './env.js';

export const DEFAULT_PREFIX = optionalEnv('PREFIX') ?? '!';
export const EMBED_COLOR = 0x8110cc;
export const BOT_REPO_URL = 'https://github.com/vinicgobbi/vini-bot';

export function discordToken(): string {
  return requireEnv('DISCORD_TOKEN');
}

export function githubToken(): string | undefined {
  return optionalEnv('GITHUB_TOKEN');
}

export function dbConfig() {
  const port = Number(optionalEnv('DB_PORT') ?? 3306);
  if (!Number.isInteger(port)) throw new Error('DB_PORT precisa ser um número');

  return {
    host: optionalEnv('DB_HOST') ?? 'localhost',
    port,
    user: requireEnv('DB_USER'),
    password: requireEnv('DB_PASSWORD'),
    database: requireEnv('DB_NAME'),
  };
}
