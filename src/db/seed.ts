import '../env.js';
import { createLogger } from '../lib/logger.js';
import { readDefaultLanguages, upsertLanguages } from '../services/languages.js';
import { closeDb } from './index.js';

const log = createLogger('db:seed');

try {
  const total = await upsertLanguages(readDefaultLanguages());
  log.info(`${total} linguagens inseridas/atualizadas a partir de data/languages.json`);
} catch (error) {
  log.error('Falha ao popular o banco', error);
  process.exitCode = 1;
} finally {
  await closeDb();
}
