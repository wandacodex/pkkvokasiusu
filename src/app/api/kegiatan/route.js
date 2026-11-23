import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/src/lib/auth';
import { getCollection, addItem, updateItem, deleteItem, KEYS } from '@/src/lib/redis';
import { ensureKegiatanData, OFFICIAL_SOURCES, KEGIATAN_CATEGORIES } from '@/src/lib/kegiatanData';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const list = await ensureKegiatanData();
    const { searchParams } = new URL(request.url);
    const q = searchParams.get('q')?.toLowerCase();
    const kategori = searchParams.get('kategori');
    const tahun = searchParams.get('tahun');
    const status = searchParams.get('status');
    const sumber = searchParams.get('sumber');

    let result = [...list];

    if (kategori && kategori !== 'Semua') {
      result = result.filter((item) => item.kategori === kategori);
    }

    if (tahun && tahun !== 'Semua') {
      result = result.filter((item) => String(item.tahun) === String(tahun));
    }

    if (status && status !== 'Semua') {
      if (status === 'Arsip') {
        result = result.filter((item) => item.status === 'Arsip' || item.isArchived);
      } else {
        result = result.filter((item) => item.status === status);
      }
    }

    if (sumber && sumber !== 'Semua') {
      result = result.filter((item) => item.sumberId === sumber || item.sumberNama?.includes(sumber));
    }

    if (q) {
      result = result.filter(
        (item) =>
          item.judul?.toLowerCase().includes(q) ||
          item.deskripsi?.toLowerCase().includes(q) ||
          item.penyelenggara?.toLowerCase().includes(q) ||
          item.kategori?.toLowerCase().includes(q) ||
          item.lokasi?.toLowerCase().includes(q)
      );
    }

    // Urutkan: Aktif dahulu, lalu berdasarkan tanggal / tahun descending
    result.sort((a, b) => {
      if (a.status === 'Aktif' && b.status !== 'Aktif') return -1;
      if (a.status !== 'Aktif' && b.status === 'Aktif') return 1;
      return (b.tahun || 0) - (a.tahun || 0);
    });

    // Summary stats
    const totalKegiatan = result.length;
    const totalAktif = result.filter((k) => k.status === 'Aktif').length;
    const totalArsip = result.filter((k) => k.status === 'Arsip' || k.isArchived).length;
    const countKompetisi = result.filter((k) => k.kategori === 'Kompetisi & Perlombaan').length;
    const countPKM = result.filter((k) => k.kategori === 'Program Kreativitas Mahasiswa (PKM)').length;
    const countBeasiswa = result.filter((k) => k.kategori === 'Beasiswa & Bantuan Pendidikan').length;

    return NextResponse.json({
      success: true,
      data: result,
      total: totalKegiatan,
      stats: {
        totalKegiatan,
        totalAktif,
        totalArsip,
        countKompetisi,
        countPKM,
        countBeasiswa,
      },
      categories: KEGIATAN_CATEGORIES,
      sources: OFFICIAL_SOURCES,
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
        { success: false, error: 'Akses ditolak. Mahasiswa tidak dapat menambahkan informasi kegiatan internal.' },
        { status: 403 }
      );
    }

    const body = await request.json();
    if (!body.judul || !body.kategori || !body.tanggalPelaksanaan) {
      return NextResponse.json(
        { success: false, error: 'Judul, Kategori, dan Tanggal Pelaksanaan wajib diisi' },
        { status: 400 }
      );
    }

    // Tentukan sumber URL resmi jika memilih sumber resmi
    let sumberUrl = body.sumberUrl;
    let sumberNama = body.sumberNama;
    if (body.sumberId === 'DIRPP') {
      sumberNama = 'DIRPP USU';
      sumberUrl = sumberUrl || 'https://dirpp.usu.ac.id/id';
    } else if (body.sumberId === 'DITMAWALUMNI') {
      sumberNama = 'DITMAWALUMNI USU';
      sumberUrl = sumberUrl || 'https://ditmawalumni.usu.ac.id/id';
    } else if (body.sumberId === 'DITPLM') {
      sumberNama = 'DITPLM USU';
      sumberUrl = sumberUrl || 'https://ditplm.usu.ac.id/id';
    }

    const newKegiatan = {
      id: `keg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      judul: String(body.judul).trim().slice(0, 250),
      deskripsi: String(body.deskripsi || '').trim().slice(0, 3000),
      kategori: String(body.kategori).slice(0, 100),
      tahun: Number(body.tahun) || new Date().getFullYear(),
      tanggalPelaksanaan: String(body.tanggalPelaksanaan).slice(0, 100),
      batasPendaftaran: body.batasPendaftaran ? String(body.batasPendaftaran).slice(0, 100) : null,
      penyelenggara: String(body.penyelenggara || 'Fakultas Vokasi Universitas Sumatera Utara').slice(0, 200),
      sumberId: body.sumberId || 'INTERNAL',
      sumberNama: sumberNama || 'Fakultas Vokasi USU',
      sumberUrl: sumberUrl || 'https://vokasi.usu.ac.id/id',
      lokasi: String(body.lokasi || 'Kampus USU Padang Bulan').slice(0, 200),
      tautanPendaftaran: body.tautanPendaftaran || null,
      status: body.status || 'Aktif',
      isArchived: body.status === 'Arsip',
      createdBy: session.user.name || session.user.email,
    };

    const saved = await addItem(KEYS.KEGIATAN, newKegiatan);
    return NextResponse.json({
      success: true,
      data: saved,
      message: 'Informasi kegiatan kemahasiswaan berhasil ditambahkan!',
    });
  } catch (error) {
    console.error('[API_KEGIATAN_POST_ERROR]', error);
    return NextResponse.json({ success: false, error: 'Gagal menambahkan kegiatan: ' + error.message }, { status: 500 });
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
        { success: false, error: 'Akses ditolak. Mahasiswa tidak dapat mengubah informasi kegiatan.' },
        { status: 403 }
      );
    }

    const body = await request.json();
    if (!body.id) {
      return NextResponse.json({ success: false, error: 'ID kegiatan wajib disertakan' }, { status: 400 });
    }

    const allowedUpdates = {};
    if (body.judul !== undefined) allowedUpdates.judul = String(body.judul).trim().slice(0, 250);
    if (body.deskripsi !== undefined) allowedUpdates.deskripsi = String(body.deskripsi).trim().slice(0, 3000);
    if (body.kategori !== undefined) allowedUpdates.kategori = String(body.kategori).slice(0, 100);
    if (body.tahun !== undefined) allowedUpdates.tahun = Number(body.tahun) || new Date().getFullYear();
    if (body.tanggalPelaksanaan !== undefined) allowedUpdates.tanggalPelaksanaan = String(body.tanggalPelaksanaan).slice(0, 100);
    if (body.batasPendaftaran !== undefined) allowedUpdates.batasPendaftaran = body.batasPendaftaran ? String(body.batasPendaftaran).slice(0, 100) : null;
    if (body.penyelenggara !== undefined) allowedUpdates.penyelenggara = String(body.penyelenggara).slice(0, 200);
    if (body.sumberId !== undefined) allowedUpdates.sumberId = body.sumberId;
    if (body.sumberNama !== undefined) allowedUpdates.sumberNama = body.sumberNama;
    if (body.sumberUrl !== undefined) allowedUpdates.sumberUrl = body.sumberUrl;
    if (body.lokasi !== undefined) allowedUpdates.lokasi = String(body.lokasi).slice(0, 200);
    if (body.tautanPendaftaran !== undefined) allowedUpdates.tautanPendaftaran = body.tautanPendaftaran;
    if (body.status !== undefined) {
      allowedUpdates.status = body.status;
      allowedUpdates.isArchived = body.status === 'Arsip';
    }

    const updated = await updateItem(KEYS.KEGIATAN, body.id, allowedUpdates);
    return NextResponse.json({
      success: true,
      data: updated,
      message: 'Informasi kegiatan kemahasiswaan berhasil diperbarui!',
    });
  } catch (error) {
    console.error('[API_KEGIATAN_PUT_ERROR]', error);
    return NextResponse.json({ success: false, error: 'Gagal memperbarui kegiatan: ' + error.message }, { status: 500 });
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
        { success: false, error: 'Akses ditolak. Mahasiswa tidak dapat menghapus kegiatan.' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ success: false, error: 'Parameter ID kegiatan diperlukan' }, { status: 400 });
    }

    await deleteItem(KEYS.KEGIATAN, id);
    return NextResponse.json({ success: true, message: 'Data kegiatan kemahasiswaan berhasil dihapus.' });
  } catch (error) {
    console.error('[API_KEGIATAN_DELETE_ERROR]', error);
    return NextResponse.json({ success: false, error: 'Gagal menghapus kegiatan: ' + error.message }, { status: 500 });
  }
}
