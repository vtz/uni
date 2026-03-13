import { z } from 'zod';
import { router, protectedProcedure, adminProcedure } from '../trpc';
import { createAdminSupabaseClient } from '@/lib/db/supabase-admin';
import { getFeatureFlags, evaluateFlag, type FeatureFlag } from '@/lib/feature-flags';

const roleEnum = z.enum(['student', 'parent', 'admin']);

export const featureFlagRouter = router({
  list: protectedProcedure.query(async ({ ctx }) => {
    const supabase = createAdminSupabaseClient();
    const flags = await getFeatureFlags(supabase);

    return flags.map((flag) => ({
      key: flag.key,
      enabled: evaluateFlag(flags, flag.key, ctx.userRole),
      description: flag.description,
    }));
  }),

  listAll: adminProcedure.query(async () => {
    const supabase = createAdminSupabaseClient();
    const flags = await getFeatureFlags(supabase);
    return flags;
  }),

  create: adminProcedure
    .input(
      z.object({
        key: z
          .string()
          .min(1)
          .max(100)
          .regex(/^[a-z][a-z0-9_]*$/, 'Key must be lowercase snake_case'),
        description: z.string().max(500).default(''),
        enabled: z.boolean().default(false),
        roles: z.array(roleEnum).nullable().default(null),
      }),
    )
    .mutation(async ({ input }) => {
      const supabase = createAdminSupabaseClient();

      const { data, error } = await supabase
        .from('feature_flags')
        .insert({
          key: input.key,
          description: input.description,
          enabled: input.enabled,
          roles: input.roles,
        })
        .select()
        .single();

      if (error) {
        if (error.code === '23505') {
          throw new Error(`Feature flag "${input.key}" already exists.`);
        }
        throw new Error(`Failed to create feature flag: ${error.message}`);
      }

      return data as FeatureFlag;
    }),

  update: adminProcedure
    .input(
      z.object({
        id: z.string().uuid(),
        enabled: z.boolean().optional(),
        description: z.string().max(500).optional(),
        roles: z.array(roleEnum).nullable().optional(),
      }),
    )
    .mutation(async ({ input }) => {
      const { id, ...updates } = input;
      const supabase = createAdminSupabaseClient();

      const { data, error } = await supabase
        .from('feature_flags')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        throw new Error(`Failed to update feature flag: ${error.message}`);
      }

      return data as FeatureFlag;
    }),

  delete: adminProcedure.input(z.object({ id: z.string().uuid() })).mutation(async ({ input }) => {
    const supabase = createAdminSupabaseClient();

    const { error } = await supabase.from('feature_flags').delete().eq('id', input.id);

    if (error) {
      throw new Error(`Failed to delete feature flag: ${error.message}`);
    }

    return { success: true };
  }),
});
