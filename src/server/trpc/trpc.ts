import { initTRPC, TRPCError } from '@trpc/server';
import superjson from 'superjson';
import { ZodError } from 'zod';
import { createRequestLogger } from '@/lib/logger';
import { generateCorrelationId } from '@/lib/utils';

/**
 * Context type for tRPC procedures.
 * Will be extended with Clerk auth and Supabase client.
 */
export interface Context {
  correlationId: string;
  userId: string | null;
  userRole: 'student' | 'parent' | 'admin' | null;
}

/**
 * Create context for each tRPC request.
 */
export async function createContext(): Promise<Context> {
  const correlationId = generateCorrelationId();

  // TODO: Extract userId and userRole from Clerk session
  return {
    correlationId,
    userId: null,
    userRole: null,
  };
}

const t = initTRPC.context<Context>().create({
  transformer: superjson,
  errorFormatter({ shape, error }) {
    return {
      ...shape,
      data: {
        ...shape.data,
        zodError: error.cause instanceof ZodError ? error.cause.flatten() : null,
      },
    };
  },
});

/**
 * Logging middleware - logs every procedure call with latency (SRE golden signal).
 */
const loggerMiddleware = t.middleware(async ({ path, type, next, ctx }) => {
  const log = createRequestLogger(ctx.correlationId, { path, type });
  const start = performance.now();

  log.info('tRPC request started');

  const result = await next();

  const latencyMs = Math.round(performance.now() - start);

  if (result.ok) {
    log.info({ latencyMs }, 'tRPC request completed');
  } else {
    log.error({ latencyMs, error: result.error.message }, 'tRPC request failed');
  }

  return result;
});

/**
 * Auth middleware - requires authenticated user.
 */
const authMiddleware = t.middleware(async ({ ctx, next }) => {
  if (!ctx.userId) {
    throw new TRPCError({
      code: 'UNAUTHORIZED',
      message: 'You must be signed in to perform this action.',
    });
  }

  return next({
    ctx: {
      ...ctx,
      userId: ctx.userId,
      userRole: ctx.userRole ?? 'student',
    },
  });
});

/**
 * Admin middleware - requires admin role.
 */
const adminMiddleware = t.middleware(async ({ ctx, next }) => {
  if (ctx.userRole !== 'admin') {
    throw new TRPCError({
      code: 'FORBIDDEN',
      message: 'Admin access required.',
    });
  }
  return next({ ctx });
});

// Export reusable router and procedure helpers
export const router = t.router;
export const publicProcedure = t.procedure.use(loggerMiddleware);
export const protectedProcedure = t.procedure.use(loggerMiddleware).use(authMiddleware);
export const adminProcedure = t.procedure
  .use(loggerMiddleware)
  .use(authMiddleware)
  .use(adminMiddleware);
