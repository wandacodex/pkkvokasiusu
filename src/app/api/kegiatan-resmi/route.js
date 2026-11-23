import { NextResponse } from 'next/server';
import { fetchSatkerPostsByTab, normalizeSatkerPost, SATKER_ENDPOINTS } from '@/src/lib/satkerPostData';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const tab = searchParams.get('tab') || 'agenda';
    const limit = parseInt(searchParams.get('limit') || '6', 10);

    // Jika tab adalah 'pusat_lengkap', kita fetch paralel dari DITMAWALUMNI, DIRPLM, dan DIRPP
    if (tab === 'pusat' || tab === 'pusat_lengkap') {
      try {
        const [resDitmawa, resDirpp, resDirplm] = await Promise.all([
          fetch(`${SATKER_ENDPOINTS.DITMAWA_BEASISWA}&limit=3`, { next: { revalidate: 300 } }).then(r => r.json()).catch(() => null),
          fetch(`${SATKER_ENDPOINTS.DIRPP_PENGUMUMAN}&limit=2`, { next: { revalidate: 300 } }).then(r => r.json()).catch(() => null),
          fetch(`${SATKER_ENDPOINTS.DIRPLM_PENGUMUMAN}&limit=2`, { next: { revalidate: 300 } }).then(r => r.json()).catch(() => null),
        ]);

        const combined = [];
        if (resDitmawa?.post?.data) {
          resDitmawa.post.data.forEach(item => {
            const n = normalizeSatkerPost(item, 'DITMAWALUMNI USU', 'Beasiswa');
            if (n) combined.push(n);
          });
        }
        if (resDirpp?.post?.data) {
          resDirpp.post.data.forEach(item => {
            const n = normalizeSatkerPost(item, 'DIRPP USU', 'Pengembangan & KKN');
            if (n) combined.push(n);
          });
        }
        if (resDirplm?.post?.data) {
          resDirplm.post.data.forEach(item => {
            const n = normalizeSatkerPost(item, 'DITPLM USU', 'Layanan Mahasiswa');
            if (n) combined.push(n);
          });
        }

        // Urutkan berdasarkan tanggal descending
        combined.sort((a, b) => new Date(b.publishedAt || 0) - new Date(a.publishedAt || 0));

        return NextResponse.json({
          success: true,
          tab: 'pusat',
          total: (resDitmawa?.post?.total || 0) + (resDirpp?.post?.total || 0) + (resDirplm?.post?.total || 0),
          data: combined.slice(0, limit),
        });
      } catch (e) {
        console.warn('[API_SATKER_PUSAT_ERROR]', e.message);
      }
    }

    const result = await fetchSatkerPostsByTab(tab, limit);
    return NextResponse.json(result);
  } catch (error) {
    console.error('[API_KEGIATAN_RESMI_ERROR]', error);
    return NextResponse.json(
      { success: false, error: 'Gagal memuat kegiatan resmi: ' + error.message, data: [] },
      { status: 500 }
    );
  }
}
