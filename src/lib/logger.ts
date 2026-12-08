type Level = 'info' | 'warn' | 'error';

const output: Record<Level, (...data: unknown[]) => void> = {
  info: console.log,
  warn: console.warn,
  error: console.error,
};

function write(level: Level, scope: string, message: string, extra: unknown[]): void {
  output[level](`${new Date().toISOString()} ${level.toUpperCase().padEnd(5)} [${scope}] ${message}`, ...extra);
}

export function createLogger(scope: string) {
  return {
    info: (message: string, ...extra: unknown[]) => write('info', scope, message, extra),
    warn: (message: string, ...extra: unknown[]) => write('warn', scope, message, extra),
    error: (message: string, ...extra: unknown[]) => write('error', scope, message, extra),
  };
}
