import { initTRPC, TRPCError } from '@trpc/server';
import superjson from 'superjson';
import { ZodError } from 'zod';
import { auth } from '@clerk/nextjs/server';
import { createRequestLogger } from '@/lib/logger';
import { generateCorrelationId } from '@/lib/utils';
import { createAdminSupabaseClient } from '@/lib/db/supabase-admin';

export interface Context {
  correlationId: string;
  userId: string | null;
  userRole: 'student' | 'parent' | 'admin' | null;
}

export async function createContext(): Promise<Context> {
  const correlationId = generateCorrelationId();

  try {
    const { userId, sessionClaims } = await auth();

    if (!userId) {
      return { correlationId, userId: null, userRole: null };
    }

    const metadata = sessionClaims?.metadata as Record<string, unknown> | undefined;
    const userRole = (metadata?.role as Context['userRole']) ?? 'student';

    return { correlationId, userId, userRole };
  } catch {
    return { correlationId, userId: null, userRole: null };
  }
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
 * Resolves Clerk user → Supabase profile and provides a Supabase admin client.
 * Use `userProcedure` for any operation that needs DB access to user-scoped data.
 */
const withProfileMiddleware = t.middleware(async ({ ctx, next }) => {
  if (!ctx.userId) {
    throw new TRPCError({ code: 'UNAUTHORIZED' });
  }

  const supabase = createAdminSupabaseClient();
  const { data: profile, error } = await supabase
    .from('profiles')
    .select('id, role, onboarding_completed')
    .eq('clerk_user_id', ctx.userId)
    .single();

  if (error || !profile) {
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: 'User profile not found. Please complete signup.',
    });
  }

  return next({
    ctx: {
      ...ctx,
      profileId: profile.id as string,
      onboardingCompleted: profile.onboarding_completed as boolean,
      supabase,
    },
  });
});

const adminMiddleware = t.middleware(async ({ ctx, next }) => {
  if (ctx.userRole !== 'admin') {
    throw new TRPCError({
      code: 'FORBIDDEN',
      message: 'Admin access required.',
    });
  }
  return next({ ctx });
});

export const router = t.router;
export const publicProcedure = t.procedure.use(loggerMiddleware);
export const protectedProcedure = t.procedure.use(loggerMiddleware).use(authMiddleware);
export const userProcedure = t.procedure
  .use(loggerMiddleware)
  .use(authMiddleware)
  .use(withProfileMiddleware);
export const adminProcedure = t.procedure
  .use(loggerMiddleware)
  .use(authMiddleware)
  .use(adminMiddleware);
