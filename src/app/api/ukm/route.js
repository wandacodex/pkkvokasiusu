import { NextResponse } from 'next/server';
import { UKM_VOKASI_DATA, UKM_CLUSTERS, getUkmBySlug, getUkmByCluster, searchUkm } from '@/src/lib/ukmData';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get('slug');
    const cluster = searchParams.get('cluster') || 'semua';
    const q = searchParams.get('q');

    // Jika mencari 1 UKM spesifik by slug
    if (slug) {
      const ukm = getUkmBySlug(slug);
      if (!ukm) {
        return NextResponse.json({ success: false, error: 'UKM tidak ditemukan' }, { status: 404 });
      }
      return NextResponse.json({ success: true, data: ukm });
    }

    let result = [...UKM_VOKASI_DATA];

    // Filter kluster
    if (cluster && cluster !== 'semua') {
      result = getUkmByCluster(cluster);
    }

    // Filter pencarian
    if (q && q.trim()) {
      const query = q.toLowerCase().trim();
      result = result.filter(u =>
        u.name.toLowerCase().includes(query) ||
        u.singkatan.toLowerCase().includes(query) ||
        u.kluster.toLowerCase().includes(query) ||
        u.tagline.toLowerCase().includes(query) ||
        u.deskripsi.toLowerCase().includes(query) ||
        u.allMembers.some(m => m.nama.toLowerCase().includes(query) || m.idNumber.includes(query) || m.jabatan.toLowerCase().includes(query))
      );
    }

    // Hitung total statistik
    const totalUkm = UKM_VOKASI_DATA.length;
    const totalMembers = UKM_VOKASI_DATA.reduce((acc, curr) => acc + curr.totalAnggota, 0);

    return NextResponse.json({
      success: true,
      total: result.length,
      totalAll: totalUkm,
      totalMembers,
      clusters: UKM_CLUSTERS,
      data: result,
    });
  } catch (error) {
    console.error('[API_UKM_ERROR]', error);
    return NextResponse.json(
      { success: false, error: 'Gagal memuat data UKM: ' + error.message },
      { status: 500 }
    );
  }
}
