import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/src/lib/auth';
import { getCollection, addItem, addItems, updateItem, deleteItem, setCollection, KEYS } from '@/src/lib/redis';
import {
  INITIAL_TRACER,
  TRACER_PRODI_STATS,
  TRACER_YEARLY_DATA,
  TRACER_DATA_SOURCE_INFO,
  TRACER_MULTI_YEAR_TREND
} from '@/src/lib/mockData';

async function ensureTracerData() {
  const data = await getCollection(KEYS.TRACER);
  if (!data || data.length === 0) {
    await setCollection(KEYS.TRACER, INITIAL_TRACER);
    return INITIAL_TRACER;
  }
  return data;
}

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const session = await getServerSession(authOptions);
    const list = await ensureTracerData();
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('q')?.toLowerCase();
    const statusKerja = searchParams.get('status');
    let prodi = searchParams.get('prodi');
    const tahun = searchParams.get('tahun');

    // Data-Level Access Control (DLAC) untuk Pegawai
    if (session?.user?.role === 'PEGAWAI') {
      const pegawaiProdi = session.user.prodi;
      if (prodi && prodi !== 'Semua' && prodi !== pegawaiProdi) {
        return NextResponse.json(
          {
            success: false,
            error: `Akses ditolak (Data-Level Access Control). Anda hanya berwenang mengakses data Program Studi "${pegawaiProdi}".`,
          },
          { status: 403 }
        );
      }
      prodi = pegawaiProdi;
    }

    let result = [...list];

    if (statusKerja && statusKerja !== 'Semua') {
      result = result.filter(item => item.statusPekerjaan === statusKerja);
    }
    if (prodi && prodi !== 'Semua') {
      result = result.filter(item => item.prodi === prodi);
    }
    if (tahun && tahun !== 'Semua') {
      result = result.filter(item => String(item.tahunLulus) === String(tahun));
    }

    if (search) {
      result = result.filter(item =>
        item.namaAlumni?.toLowerCase().includes(search) ||
        item.nim?.toLowerCase().includes(search) ||
        item.namaInstansi?.toLowerCase().includes(search) ||
        item.posisiJabatan?.toLowerCase().includes(search) ||
        item.prodi?.toLowerCase().includes(search)
      );
    }

    // Tracer Stats Calculation based on filtered results
    const totalMahasiswa = result.length;
    const countBekerja = result.filter(t => t.statusPekerjaan === 'Bekerja' || t.statusPekerjaan === 'Bekerja Penuh Waktu' || t.statusPekerjaan === 'Bekerja Paruh Waktu').length;
    const countBelumMemungkinkanBekerja = result.filter(t => t.statusPekerjaan === 'Belum Memungkinkan Bekerja').length;
    const countWiraswasta = result.filter(t => t.statusPekerjaan === 'Wiraswasta').length;
    const countMelanjutkanPendidikan = result.filter(t => t.statusPekerjaan === 'Melanjutkan Pendidikan').length;
    const countMencariKerja = result.filter(t => t.statusPekerjaan === 'Tidak Kerja Tetapi Sedang Mencari Pekerjaan' || t.statusPekerjaan === 'Mencari Kerja').length;

    const percentBekerja = totalMahasiswa ? Number(((countBekerja / totalMahasiswa) * 100).toFixed(1)) : 0;
    const percentBelumMemungkinkanBekerja = totalMahasiswa ? Number(((countBelumMemungkinkanBekerja / totalMahasiswa) * 100).toFixed(1)) : 0;
    const percentWiraswasta = totalMahasiswa ? Number(((countWiraswasta / totalMahasiswa) * 100).toFixed(1)) : 0;
    const percentMelanjutkanPendidikan = totalMahasiswa ? Number(((countMelanjutkanPendidikan / totalMahasiswa) * 100).toFixed(1)) : 0;
    const percentMencariKerja = totalMahasiswa ? Number(((countMencariKerja / totalMahasiswa) * 100).toFixed(1)) : 0;

    const analyticsData = {
      totalMahasiswa,
      countBekerja,
      countBelumMemungkinkanBekerja,
      countWiraswasta,
      countMelanjutkanPendidikan,
      countMencariKerja,
      percentBekerja,
      percentBelumMemungkinkanBekerja,
      percentWiraswasta,
      percentMelanjutkanPendidikan,
      percentMencariKerja
    };

    const activeProdiStats = (tahun && TRACER_YEARLY_DATA[tahun]?.prodiStats)
      ? TRACER_YEARLY_DATA[tahun].prodiStats
      : (TRACER_PRODI_STATS || []);

    return NextResponse.json({
      success: true,
      data: session ? result : [], // Data individual responden bersifat privat (hanya dapat diakses staf & admin terverifikasi)
      total: result.length,
      analytics: analyticsData,
      stats: analyticsData,
      prodiStats: activeProdiStats,
      yearlyData: TRACER_YEARLY_DATA,
      multiYearTrend: TRACER_MULTI_YEAR_TREND,
      sourceInfo: TRACER_DATA_SOURCE_INFO,
      prodiAccess: session?.user?.role === 'PEGAWAI' ? session.user.prodi : null,
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ success: false, error: 'Akses ditolak. Silakan login terlebih dahulu.' }, { status: 401 });
    }

    if (session.user.role === 'MAHASISWA') {
      return NextResponse.json(
        { success: false, error: 'Akses ditolak. Mahasiswa tidak dapat menambahkan data administrasi internal.' },
        { status: 403 }
      );
    }

    const body = await request.json();

    // Data-Level Access Control untuk Pegawai
    if (session.user.role === 'PEGAWAI') {
      const pegawaiProdi = session.user.prodi;
      if (body.prodi && body.prodi !== pegawaiProdi) {
        return NextResponse.json(
          {
            success: false,
            error: `Akses ditolak (Data-Level Access Control). Anda hanya berwenang menambahkan data untuk Program Studi "${pegawaiProdi}".`,
          },
          { status: 403 }
        );
      }
      body.prodi = pegawaiProdi;
    }

    // Support bulk insertion for Excel import
    const items = Array.isArray(body) ? body : body.items;
    if (Array.isArray(items)) {
      if (items.length > 1000) {
        return NextResponse.json({ success: false, error: 'Jumlah data impor melebihi batas maksimal (1.000 baris per unggahan)' }, { status: 400 });
      }

      if (session.user.role === 'PEGAWAI') {
        const pegawaiProdi = session.user.prodi;
        const invalidProdiItem = items.find(it => it.prodi && it.prodi !== pegawaiProdi);
        if (invalidProdiItem) {
          return NextResponse.json(
            {
              success: false,
              error: `Akses ditolak (Data-Level Access Control). Berkas impor memuat data dari Program Studi lain (${invalidProdiItem.prodi}). Anda hanya berwenang untuk "${pegawaiProdi}".`,
            },
            { status: 403 }
          );
        }
      }

      const validItems = items
        .filter(item => item.namaAlumni && item.nim && item.tahunLulus)
        .map(item => ({
          id: `TRC-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          nim: String(item.nim).trim().slice(0, 30),
          namaAlumni: String(item.namaAlumni).trim().slice(0, 150),
          tahunLulus: Number(item.tahunLulus) || new Date().getFullYear(),
          prodi: session.user.role === 'PEGAWAI' ? session.user.prodi : String(item.prodi || 'D3 Teknik Informatika').slice(0, 100),
          statusPekerjaan: String(item.statusPekerjaan || 'Bekerja').slice(0, 50),
          namaInstansi: String(item.namaInstansi || '-').slice(0, 150),
          posisiJabatan: String(item.posisiJabatan || '-').slice(0, 100),
          bidangUsaha: String(item.bidangUsaha || '-').slice(0, 100),
          lokasiKerja: String(item.lokasiKerja || 'Indonesia').slice(0, 100),
          waktuTungguBulan: Number(item.waktuTungguBulan) || 2,
          keselarasanBidang: String(item.keselarasanBidang || 'Sangat Selaras').slice(0, 50),
          tingkatGaji: String(item.tingkatGaji || 'Rp 5.000.000 - Rp 8.000.000').slice(0, 50),
          email: String(item.email || '').slice(0, 100),
          noHp: String(item.noHp || '').slice(0, 30),
          tanggalSubmit: item.tanggalSubmit || new Date().toISOString().slice(0, 10)
        }));

      if (validItems.length === 0) {
        return NextResponse.json({ success: false, error: 'Tidak ada data alumni valid yang dapat diimpor' }, { status: 400 });
      }

      const savedList = await addItems(KEYS.TRACER, validItems);
      return NextResponse.json({
        success: true,
        count: savedList.length,
        message: `Berhasil mengimpor ${savedList.length} data tracer study alumni ke Upstash Redis`
      });
    }

    if (!body.namaAlumni || !body.nim || !body.tahunLulus) {
      return NextResponse.json(
        { success: false, error: 'Nama Alumni, NIM, dan Tahun Lulus wajib diisi' },
        { status: 400 }
      );
    }

    const newItem = {
      id: `TRC-${Date.now()}`,
      nim: String(body.nim).trim().slice(0, 30),
      namaAlumni: String(body.namaAlumni).trim().slice(0, 150),
      tahunLulus: Number(body.tahunLulus),
      prodi: session.user.role === 'PEGAWAI' ? session.user.prodi : String(body.prodi || 'D3 Teknik Informatika').slice(0, 100),
      statusPekerjaan: String(body.statusPekerjaan || 'Bekerja').slice(0, 50),
      namaInstansi: String(body.namaInstansi || '-').slice(0, 150),
      posisiJabatan: String(body.posisiJabatan || '-').slice(0, 100),
      bidangUsaha: String(body.bidangUsaha || '-').slice(0, 100),
      lokasiKerja: String(body.lokasiKerja || 'Indonesia').slice(0, 100),
      waktuTungguBulan: Number(body.waktuTungguBulan) || 2,
      keselarasanBidang: String(body.keselarasanBidang || 'Sangat Selaras').slice(0, 50),
      tingkatGaji: String(body.tingkatGaji || 'Rp 5.000.000 - Rp 8.000.000').slice(0, 50),
      email: String(body.email || '').slice(0, 100),
      noHp: String(body.noHp || '').slice(0, 30),
      tanggalSubmit: new Date().toISOString().slice(0, 10)
    };

    const saved = await addItem(KEYS.TRACER, newItem);
    return NextResponse.json({ success: true, data: saved, message: 'Data Tracer Study berhasil disimpan.' });
  } catch (error) {
    console.error('[API_TRACER_POST_ERROR]', error);
    return NextResponse.json({ success: false, error: 'Terjadi kesalahan sistem saat menyimpan data tracer study.' }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ success: false, error: 'Akses ditolak. Silakan login terlebih dahulu.' }, { status: 401 });
    }

    if (session.user.role === 'MAHASISWA') {
      return NextResponse.json(
        { success: false, error: 'Akses ditolak. Mahasiswa tidak dapat mengubah data administrasi internal.' },
        { status: 403 }
      );
    }

    const body = await request.json();
    if (!body.id) {
      return NextResponse.json({ success: false, error: 'ID Tracer diperlukan' }, { status: 400 });
    }

    const list = await ensureTracerData();
    const existing = list.find(item => String(item.id) === String(body.id));
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Data tracer study tidak ditemukan.' }, { status: 404 });
    }

    if (session.user.role === 'PEGAWAI') {
      const pegawaiProdi = session.user.prodi;
      if (existing.prodi !== pegawaiProdi) {
        return NextResponse.json(
          {
            success: false,
            error: `Akses ditolak (Data-Level Access Control). Anda tidak berwenang mengedit data dari Program Studi "${existing.prodi}".`,
          },
          { status: 403 }
        );
      }
      if (body.prodi && body.prodi !== pegawaiProdi) {
        return NextResponse.json(
          {
            success: false,
            error: `Akses ditolak. Anda tidak diperbolehkan memindahkan data ke Program Studi lain (${body.prodi}).`,
          },
          { status: 403 }
        );
      }
    }

    // Whitelist field yang diizinkan untuk diubah
    const allowedUpdates = {};
    if (body.nim !== undefined) allowedUpdates.nim = String(body.nim).trim().slice(0, 30);
    if (body.namaAlumni !== undefined) allowedUpdates.namaAlumni = String(body.namaAlumni).trim().slice(0, 150);
    if (body.tahunLulus !== undefined) allowedUpdates.tahunLulus = Number(body.tahunLulus) || new Date().getFullYear();
    if (body.prodi !== undefined) {
      allowedUpdates.prodi = session.user.role === 'PEGAWAI' ? session.user.prodi : String(body.prodi).slice(0, 100);
    }
    if (body.statusPekerjaan !== undefined) allowedUpdates.statusPekerjaan = String(body.statusPekerjaan).slice(0, 50);
    if (body.namaInstansi !== undefined) allowedUpdates.namaInstansi = String(body.namaInstansi).slice(0, 150);
    if (body.posisiJabatan !== undefined) allowedUpdates.posisiJabatan = String(body.posisiJabatan).slice(0, 100);
    if (body.bidangUsaha !== undefined) allowedUpdates.bidangUsaha = String(body.bidangUsaha).slice(0, 100);
    if (body.lokasiKerja !== undefined) allowedUpdates.lokasiKerja = String(body.lokasiKerja).slice(0, 100);
    if (body.waktuTungguBulan !== undefined) allowedUpdates.waktuTungguBulan = Number(body.waktuTungguBulan) || 0;
    if (body.keselarasanBidang !== undefined) allowedUpdates.keselarasanBidang = String(body.keselarasanBidang).slice(0, 50);
    if (body.tingkatGaji !== undefined) allowedUpdates.tingkatGaji = String(body.tingkatGaji).slice(0, 50);
    if (body.email !== undefined) allowedUpdates.email = String(body.email).slice(0, 100);
    if (body.noHp !== undefined) allowedUpdates.noHp = String(body.noHp).slice(0, 30);

    const updated = await updateItem(KEYS.TRACER, body.id, allowedUpdates);
    return NextResponse.json({ success: true, data: updated, message: 'Data tracer study berhasil diperbarui' });
  } catch (error) {
    console.error('[API_TRACER_PUT_ERROR]', error);
    return NextResponse.json({ success: false, error: 'Terjadi kesalahan sistem saat memperbarui data tracer study.' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ success: false, error: 'Akses ditolak. Silakan login terlebih dahulu.' }, { status: 401 });
    }

    if (session.user.role === 'MAHASISWA') {
      return NextResponse.json(
        { success: false, error: 'Akses ditolak. Mahasiswa tidak dapat menghapus data administrasi internal.' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ success: false, error: 'Parameter ID diperlukan' }, { status: 400 });
    }

    const list = await ensureTracerData();
    const existing = list.find(item => String(item.id) === String(id));
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Data tracer study tidak ditemukan.' }, { status: 404 });
    }

    if (session.user.role === 'PEGAWAI') {
      const pegawaiProdi = session.user.prodi;
      if (existing.prodi !== pegawaiProdi) {
        return NextResponse.json(
          {
            success: false,
            error: `Akses ditolak (Data-Level Access Control). Anda tidak berwenang menghapus data Program Studi "${existing.prodi}".`,
          },
          { status: 403 }
        );
      }
    }

    await deleteItem(KEYS.TRACER, id);
    return NextResponse.json({ success: true, message: 'Data alumni tracer study berhasil dihapus' });
  } catch (error) {
    console.error('[API_TRACER_DELETE_ERROR]', error);
    return NextResponse.json({ success: false, error: 'Terjadi kesalahan sistem saat menghapus data tracer study.' }, { status: 500 });
  }
}
