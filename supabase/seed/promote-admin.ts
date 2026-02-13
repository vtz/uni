/**
 * Promote a user to admin role.
 *
 * Usage: npx tsx supabase/seed/promote-admin.ts <email>
 *
 * Requires:
 *   CLERK_SECRET_KEY          — Clerk backend API key
 *   NEXT_PUBLIC_SUPABASE_URL  — Supabase project URL
 *   SUPABASE_SERVICE_ROLE_KEY — Supabase service role key
 *
 * Reads from .env.local automatically.
 */

import { createClerkClient } from '@clerk/backend';
import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';

// ---------------------------------------------------------------------------
// Load .env.local (simple parser, no dependency needed)
// ---------------------------------------------------------------------------
function loadEnv() {
  const envPath = path.resolve(__dirname, '../../.env.local');
  if (!fs.existsSync(envPath)) {
    console.warn('.env.local not found, relying on environment variables');
    return;
  }
  const lines = fs.readFileSync(envPath, 'utf-8').split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const value = trimmed
      .slice(eqIndex + 1)
      .trim()
      .replace(/^["']|["']$/g, '');
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

loadEnv();

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
async function main() {
  const email = process.argv[2];

  if (!email) {
    console.error('Usage: npx tsx supabase/seed/promote-admin.ts <email>');
    process.exit(1);
  }

  const clerkSecretKey = process.env['CLERK_SECRET_KEY'];
  const supabaseUrl = process.env['NEXT_PUBLIC_SUPABASE_URL'];
  const serviceRoleKey = process.env['SUPABASE_SERVICE_ROLE_KEY'];

  if (!clerkSecretKey) {
    console.error('Missing CLERK_SECRET_KEY in environment');
    process.exit(1);
  }
  if (!supabaseUrl || !serviceRoleKey) {
    console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
    process.exit(1);
  }

  // 1. Find Clerk user by email
  const clerk = createClerkClient({ secretKey: clerkSecretKey });

  console.log(`Looking up Clerk user with email: ${email}...`);
  const users = await clerk.users.getUserList({ emailAddress: [email] });

  const clerkUser = users.data[0];
  if (!clerkUser) {
    console.error(`No Clerk user found with email: ${email}`);
    console.error('Make sure the user has signed up first.');
    process.exit(1);
  }
  console.log(`Found Clerk user: ${clerkUser.id} (${clerkUser.firstName} ${clerkUser.lastName})`);

  // 2. Update Clerk publicMetadata
  console.log('Setting Clerk publicMetadata: role=admin, onboarded=true...');
  await clerk.users.updateUser(clerkUser.id, {
    publicMetadata: {
      ...clerkUser.publicMetadata,
      role: 'admin',
      onboarded: true,
    },
  });
  console.log('Clerk metadata updated.');

  // 3. Upsert Supabase profile
  const supabase = createClient(supabaseUrl, serviceRoleKey);
  const fullName = [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(' ') || 'Admin';

  console.log('Upserting Supabase profile with role=admin...');
  const { error } = await supabase.from('profiles').upsert(
    {
      clerk_user_id: clerkUser.id,
      email,
      full_name: fullName,
      role: 'admin',
      avatar_url: clerkUser.imageUrl ?? null,
      onboarding_completed: true,
    },
    { onConflict: 'clerk_user_id' },
  );

  if (error) {
    console.error('Supabase upsert error:', error.message);
    process.exit(1);
  }

  console.log(`\nDone! ${email} is now an admin.`);
  console.log('Sign out and back in for changes to take effect in the browser.');
}

main().catch((err) => {
  console.error('Unexpected error:', err);
  process.exit(1);
});
