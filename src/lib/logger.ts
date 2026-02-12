import pino from 'pino';

const isServer = typeof window === 'undefined';

export const logger = pino({
  level: process.env['LOG_LEVEL'] ?? 'info',
  ...(isServer
    ? {
        formatters: {
          level(label: string) {
            return { level: label };
          },
        },
        timestamp: pino.stdTimeFunctions.isoTime,
      }
    : {
        browser: {
          asObject: true,
        },
      }),
});

/**
 * Create a child logger with correlation ID for request tracing (SRE pattern).
 */
export function createRequestLogger(correlationId: string, meta?: Record<string, unknown>) {
  return logger.child({ correlationId, ...meta });
}
