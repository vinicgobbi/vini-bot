import '../env.js';
import { createLogger } from '../lib/logger.js';
import { closeDb, runMigrations } from './index.js';

const log = createLogger('db:migrate');

try {
  await runMigrations();
  log.info('Migrations aplicadas');
} catch (error) {
  log.error('Falha ao aplicar as migrations', error);
  process.exitCode = 1;
} finally {
  await closeDb();
}
