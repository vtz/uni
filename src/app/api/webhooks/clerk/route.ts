import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { Webhook } from 'svix';
import { logger } from '@/lib/logger';

interface ClerkWebhookEvent {
  type: string;
  data: {
    id: string;
    email_addresses: Array<{ email_address: string }>;
    first_name: string | null;
    last_name: string | null;
    image_url: string | null;
    public_metadata: Record<string, unknown>;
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

  logger.info({ type, userId: data.id }, 'Clerk webhook received');

  switch (type) {
    case 'user.created': {
      // TODO: Create profile in Supabase
      const email = data.email_addresses[0]?.email_address ?? '';
      const fullName = [data.first_name, data.last_name].filter(Boolean).join(' ') || 'User';

      logger.info(
        { email, fullName, clerkUserId: data.id },
        'New user created - syncing to Supabase',
      );

      // TODO: Supabase insert
      // await supabase.from('profiles').insert({
      //   clerk_user_id: data.id,
      //   email,
      //   full_name: fullName,
      //   avatar_url: data.image_url,
      //   role: data.public_metadata.role ?? 'student',
      // });

      break;
    }
    case 'user.updated': {
      logger.info({ clerkUserId: data.id }, 'User updated - syncing to Supabase');
      // TODO: Supabase update
      break;
    }
    case 'user.deleted': {
      logger.info({ clerkUserId: data.id }, 'User deleted - removing from Supabase');
      // TODO: Supabase delete (soft or hard based on policy)
      break;
    }
    default:
      logger.info({ type }, 'Unhandled webhook event type');
  }

  return NextResponse.json({ received: true });
}
