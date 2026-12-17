import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { contactMessages } from '@/db/schema';
import { requireAdmin } from '@/lib/auth';
import { adminContactStatusSchema } from '@/lib/validators';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const { id } = await params;
  const msgId = Number(id);
  if (!Number.isInteger(msgId) || msgId <= 0) {
    return NextResponse.json({ error: 'Invalid message ID' }, { status: 400 });
  }

  const body = await request.json();
  const parsed = adminContactStatusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid status' },
      { status: 400 }
    );
  }

  const [updated] = await db
    .update(contactMessages)
    .set({ status: parsed.data.status })
    .where(eq(contactMessages.id, msgId))
    .returning();

  if (!updated) {
    return NextResponse.json({ error: 'Message not found' }, { status: 404 });
  }

  return NextResponse.json({ message: updated });
}
