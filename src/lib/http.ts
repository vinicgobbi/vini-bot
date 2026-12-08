import { BOT_REPO_URL } from '../config.js';
import { NetworkError, UserError } from './errors.js';

const USER_AGENT = `vini-bot (+${BOT_REPO_URL})`;
const TIMEOUT_MS = 10_000;

interface FetchJsonOptions {
  headers?: Record<string, string>;
  /** Mensagens para o usuário por status HTTP (ex.: 404 -> "não encontrado"). */
  errorMessages?: Partial<Record<number, string>>;
}

export async function fetchJson<T>(url: string, options: FetchJsonOptions = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      headers: { 'User-Agent': USER_AGENT, Accept: 'application/json', ...options.headers },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    throw new NetworkError(url, { cause: error });
  }

  if (!response.ok) {
    const message = options.errorMessages?.[response.status];
    if (message) throw new UserError(message);
    throw new NetworkError(url, { cause: new Error(`HTTP ${response.status}`) });
  }

  try {
    return (await response.json()) as T;
  } catch (error) {
    throw new NetworkError(url, { cause: error });
  }
}
