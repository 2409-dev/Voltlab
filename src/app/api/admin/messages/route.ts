import { NextResponse } from 'next/server';
import { desc } from 'drizzle-orm';
import { db } from '@/db';
import { contactMessages } from '@/db/schema';
import { requireAdmin } from '@/lib/auth';

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const messages = await db
    .select()
    .from(contactMessages)
    .orderBy(desc(contactMessages.id));

  return NextResponse.json({ messages });
}
