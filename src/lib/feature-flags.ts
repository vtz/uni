import type { SupabaseClient } from '@supabase/supabase-js';

export interface FeatureFlag {
  id: string;
  key: string;
  enabled: boolean;
  description: string;
  roles: ('student' | 'parent' | 'admin')[] | null;
  created_at: string;
  updated_at: string;
}

export async function getFeatureFlags(supabase: SupabaseClient): Promise<FeatureFlag[]> {
  const { data, error } = await supabase
    .from('feature_flags')
    .select('*')
    .order('key', { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch feature flags: ${error.message}`);
  }

  return (data as FeatureFlag[]) ?? [];
}

/**
 * Evaluates whether a flag is active for a given user role.
 * A flag is considered active when:
 *   1. `enabled` is true, AND
 *   2. `roles` is null (applies to everyone) OR the user's role is in the list
 */
export function evaluateFlag(flags: FeatureFlag[], key: string, userRole?: string | null): boolean {
  const flag = flags.find((f) => f.key === key);
  if (!flag || !flag.enabled) return false;
  if (!flag.roles || flag.roles.length === 0) return true;
  if (!userRole) return false;
  return flag.roles.includes(userRole as 'student' | 'parent' | 'admin');
}
