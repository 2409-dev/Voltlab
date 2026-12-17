import { NextResponse } from 'next/server';
import { clearAuthCookie } from '@/lib/auth';

export async function POST(request: Request) {
  const response = NextResponse.json({ ok: true });
  clearAuthCookie(response, request);
  return response;
}
