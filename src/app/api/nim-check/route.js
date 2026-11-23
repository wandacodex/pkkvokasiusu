import { NextResponse } from 'next/server';
import { checkNimUsu } from '@/src/lib/usuDirektori';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const nim = searchParams.get('nim') || searchParams.get('q');

  if (!nim) {
    return NextResponse.json(
      { success: false, message: 'Parameter NIM diperlukan.' },
      { status: 400 }
    );
  }

  const result = await checkNimUsu(nim);
  return NextResponse.json(result, { status: result.success ? 200 : 404 });
}
