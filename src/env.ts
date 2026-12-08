import { existsSync } from 'node:fs';

// Carrega o .env (se existir) antes de qualquer leitura de process.env.
// Em produção as variáveis podem vir direto do ambiente, sem arquivo.
if (existsSync('.env')) process.loadEnvFile('.env');

export function optionalEnv(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
}

export function requireEnv(name: string): string {
  const value = optionalEnv(name);
  if (!value) throw new Error(`Defina ${name} no arquivo .env (veja .env.example)`);
  return value;
}
