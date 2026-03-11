import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { Webhook } from 'svix';
import { logger } from '@/lib/logger';
import { createAdminSupabaseClient } from '@/lib/db/supabase-admin';

interface ClerkWebhookEvent {
  type: string;
  data: {
    id: string;
    email_addresses: Array<{ email_address: string }>;
    first_name: string | null;
    last_name: string | null;
    image_url: string | null;
    public_metadata: Record<string, unknown>;
    deleted?: boolean;
  };
}

export async function POST(req: Request) {
  const WEBHOOK_SECRET = process.env['CLERK_WEBHOOK_SECRET'];

  if (!WEBHOOK_SECRET) {
    logger.error('Missing CLERK_WEBHOOK_SECRET');
    return NextResponse.json({ error: 'Server configuration error' }, { status: 500 });
  }

  const headerPayload = await headers();
  const svixId = headerPayload.get('svix-id');
  const svixTimestamp = headerPayload.get('svix-timestamp');
  const svixSignature = headerPayload.get('svix-signature');

  if (!svixId || !svixTimestamp || !svixSignature) {
    return NextResponse.json({ error: 'Missing svix headers' }, { status: 400 });
  }

  const payload = await req.json();
  const body = JSON.stringify(payload);

  const wh = new Webhook(WEBHOOK_SECRET);
  let event: ClerkWebhookEvent;

  try {
    event = wh.verify(body, {
      'svix-id': svixId,
      'svix-timestamp': svixTimestamp,
      'svix-signature': svixSignature,
    }) as ClerkWebhookEvent;
  } catch (err) {
    logger.error({ err }, 'Webhook verification failed');
    return NextResponse.json({ error: 'Verification failed' }, { status: 400 });
  }

  const { type, data } = event;
  const supabase = createAdminSupabaseClient();

  logger.info({ type, userId: data.id }, 'Clerk webhook received');

  switch (type) {
    case 'user.created': {
      const email = data.email_addresses[0]?.email_address ?? '';
      const fullName = [data.first_name, data.last_name].filter(Boolean).join(' ') || 'User';
      const role = (data.public_metadata?.role as string) ?? 'student';

      const { error } = await supabase.from('profiles').insert({
        clerk_user_id: data.id,
        email,
        full_name: fullName,
        avatar_url: data.image_url,
        role,
      });

      if (error) {
        logger.error({ error, clerkUserId: data.id }, 'Failed to create profile in Supabase');
        return NextResponse.json({ error: 'Failed to sync user' }, { status: 500 });
      }

      logger.info({ email, fullName, clerkUserId: data.id }, 'Profile created in Supabase');
      break;
    }

    case 'user.updated': {
      const email = data.email_addresses[0]?.email_address ?? '';
      const fullName = [data.first_name, data.last_name].filter(Boolean).join(' ') || 'User';
      const role = (data.public_metadata?.role as string) ?? undefined;

      const updates: Record<string, unknown> = {
        email,
        full_name: fullName,
        avatar_url: data.image_url,
      };
      if (role) updates.role = role;

      const { error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('clerk_user_id', data.id);

      if (error) {
        logger.error({ error, clerkUserId: data.id }, 'Failed to update profile in Supabase');
        return NextResponse.json({ error: 'Failed to sync user update' }, { status: 500 });
      }

      logger.info({ clerkUserId: data.id }, 'Profile updated in Supabase');
      break;
    }

    case 'user.deleted': {
      const { error } = await supabase.from('profiles').delete().eq('clerk_user_id', data.id);

      if (error) {
        logger.error({ error, clerkUserId: data.id }, 'Failed to delete profile from Supabase');
      } else {
        logger.info({ clerkUserId: data.id }, 'Profile deleted from Supabase');
      }
      break;
    }

    default:
      logger.info({ type }, 'Unhandled webhook event type');
  }

  return NextResponse.json({ received: true });
}
