import { NextResponse } from 'next/server';
import { db } from '@/db';
import { contactMessages } from '@/db/schema';
import { contactSchema } from '@/lib/validators';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid contact submission' },
        { status: 400 }
      );
    }

    const [created] = await db
      .insert(contactMessages)
      .values({
        name: parsed.data.name,
        email: parsed.data.email,
        subject: parsed.data.subject,
        message: parsed.data.message,
        status: 'NEW',
      })
      .returning();

    return NextResponse.json({ message: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'Unable to submit message right now' },
      { status: 500 }
    );
  }
}
