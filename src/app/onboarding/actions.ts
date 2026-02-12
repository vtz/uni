'use server';

import { auth, clerkClient } from '@clerk/nextjs/server';

export async function completeOnboarding() {
  const { userId } = await auth();

  if (!userId) {
    return { error: 'Not authenticated' };
  }

  const client = await clerkClient();

  await client.users.updateUser(userId, {
    publicMetadata: {
      onboarded: true,
    },
  });

  return { success: true };
}
