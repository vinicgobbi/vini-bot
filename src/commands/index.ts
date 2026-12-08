import ajuda from './basicos/ajuda.js';
import avatar from './basicos/avatar.js';
import dado from './basicos/dado.js';
import ola from './basicos/ola.js';
import ping from './basicos/ping.js';
import sabio from './basicos/sabio.js';
import sync from './basicos/sync.js';
import prefixo from './config/prefixo.js';
import cep from './dev/cep.js';
import docs from './dev/docs.js';
import github from './dev/github.js';
import repo from './dev/repo.js';
import { registerCommands } from './registry.js';

/** Ordem em que os comandos aparecem no /ajuda. */
export function loadCommands(): void {
  registerCommands([ola, avatar, dado, ping, sabio, ajuda, sync, docs, github, repo, cep, prefixo]);
}
