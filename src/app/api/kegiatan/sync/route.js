import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/src/lib/auth';
import { syncOfficialKegiatan } from '@/src/lib/kegiatanData';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ success: false, error: 'Akses ditolak. Silakan login terlebih dahulu.' }, { status: 401 });
    }

    if (session.user.role === 'MAHASISWA') {
      return NextResponse.json(
        { success: false, error: 'Akses ditolak. Mahasiswa tidak memiliki izin sinkronisasi data kegiatan.' },
        { status: 403 }
      );
    }

    const result = await syncOfficialKegiatan();
    return NextResponse.json({
      success: true,
      message: result.message,
      data: result,
    });
  } catch (error) {
    console.error('[API_KEGIATAN_SYNC_ERROR]', error);
    return NextResponse.json({ success: false, error: 'Gagal melakukan sinkronisasi: ' + error.message }, { status: 500 });
  }
}
