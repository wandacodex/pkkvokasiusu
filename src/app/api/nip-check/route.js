import { NextResponse } from 'next/server';
import { normalizeNip } from '@/src/lib/staffIdentity';
import { lookupStaffProfile } from '@/src/lib/usuStaffDirectory';

export const dynamic = 'force-dynamic';
const headers = { 'Cache-Control': 'no-store' };

export async function POST(request) {
  const body = await request.json().catch(() => null);
  const nip = normalizeNip(body?.nip);
  if (!nip) return NextResponse.json({ success: false }, { status: 400, headers });

  try {
    const data = await lookupStaffProfile(nip);
    return NextResponse.json({ success: Boolean(data), data }, { status: data ? 200 : 404, headers });
  } catch {
    return NextResponse.json({ success: false }, { status: 503, headers });
  }
}
