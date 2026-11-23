import { NextResponse } from 'next/server';
import { fetchBeritaList, fetchBeritaDetail } from '@/src/lib/beritaData';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get('slug');
    const site = searchParams.get('site') || 'FV';
    const limit = parseInt(searchParams.get('limit') || '6', 10);
    const page = parseInt(searchParams.get('page') || '1', 10);
    const searchQuery = searchParams.get('q') || '';

    // Jika parameter slug ada, ambil detail 1 artikel
    if (slug) {
      let detail = await fetchBeritaDetail(slug, site);
      // Fallback jika tidak ketemu di satu site, coba site lainnya
      if (!detail.success && site === 'FV') {
        detail = await fetchBeritaDetail(slug, 'USU');
      }
      return NextResponse.json(detail, { status: detail.success ? 200 : 404 });
    }

    // Ambil daftar artikel berita
    const result = await fetchBeritaList({ site, limit, page, searchQuery });
    return NextResponse.json(result);
  } catch (error) {
    console.error('[API_BERITA_ERROR]', error);
    return NextResponse.json(
      { success: false, error: error.message, data: [] },
      { status: 500 }
    );
  }
}
