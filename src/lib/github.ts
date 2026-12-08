import { githubToken } from '../config.js';
import { fetchJson } from './http.js';

export const GITHUB_USER_PATTERN = /^[A-Za-z0-9][A-Za-z0-9-]{0,38}$/;
export const GITHUB_REPO_PATTERN = /^[A-Za-z0-9._-]{1,100}$/;

const RATE_LIMIT_MESSAGE = 'Limite de consultas ao GitHub atingido, tente novamente mais tarde.';

export interface GithubUser {
  login: string;
  name: string | null;
  bio: string | null;
  html_url: string;
  avatar_url: string;
  public_repos: number;
  public_gists: number;
  followers: number;
  following: number;
  created_at: string;
}

export interface GithubRepo {
  full_name: string;
  html_url: string;
  description: string | null;
  owner: { avatar_url: string };
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  fork: boolean;
  pushed_at: string;
}

function github<T>(path: string, notFoundMessage: string): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/vnd.github+json' };
  const token = githubToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  return fetchJson<T>(`https://api.github.com/${path}`, {
    headers,
    errorMessages: { 404: notFoundMessage, 403: RATE_LIMIT_MESSAGE, 429: RATE_LIMIT_MESSAGE },
  });
}

export function getGithubUser(login: string): Promise<GithubUser> {
  return github(`users/${login}`, 'Perfil não encontrado.');
}

export function getGithubRepo(owner: string, name: string): Promise<GithubRepo> {
  return github(`repos/${owner}/${name}`, 'Repositório não encontrado, verifique as informações!');
}
