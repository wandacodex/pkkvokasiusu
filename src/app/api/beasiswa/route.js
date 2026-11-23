import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/src/lib/auth';
import { getCollection, addItem, addItems, updateItem, deleteItem, setCollection, KEYS } from '@/src/lib/redis';
import { INITIAL_BEASISWA } from '@/src/lib/mockData';

async function ensureBeasiswaData() {
  const data = await getCollection(KEYS.BEASISWA);
  if (!data || data.length === 0) {
    await setCollection(KEYS.BEASISWA, INITIAL_BEASISWA);
    return INITIAL_BEASISWA;
  }
  return data;
}

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const session = await getServerSession(authOptions);
    const list = await ensureBeasiswaData();
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('q')?.toLowerCase();
    const jenis = searchParams.get('jenis');
    let prodi = searchParams.get('prodi');
    const tahun = searchParams.get('tahun');

    // Data-Level Access Control (DLAC) untuk PEGAWAI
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

    if (jenis && jenis !== 'Semua') {
      result = result.filter(item => item.jenisBeasiswa === jenis);
    }
    if (prodi && prodi !== 'Semua') {
      result = result.filter(item => item.prodi === prodi);
    }
    if (tahun && tahun !== 'Semua') {
      result = result.filter(item => String(item.periodeTahun) === String(tahun));
    }

    if (search) {
      result = result.filter(item =>
        item.namaMahasiswa?.toLowerCase().includes(search) ||
        item.nim?.toLowerCase().includes(search) ||
        item.prodi?.toLowerCase().includes(search) ||
        item.jenisBeasiswa?.toLowerCase().includes(search)
      );
    }

    // Statistik Beasiswa Dinamis & Konsisten (Dihitung dari `result` yang difilter)
    const totalCatatan = result.length;
    // Deduplikasi: Hitung mahasiswa unik berdasarkan NIM agar tidak ganda
    const totalMahasiswaUnik = new Set(result.map(i => i.nim).filter(Boolean)).size;
    const beasiswaTypes = Array.from(new Set(result.map(i => i.jenisBeasiswa).filter(Boolean)));
    const prodiCount = Array.from(new Set(result.map(i => i.prodi).filter(Boolean))).length;

    return NextResponse.json({
      success: true,
      data: result,
      total: totalCatatan,
      summary: {
        totalMahasiswa: totalCatatan,
        totalMahasiswaUnik,
        beasiswaTypes,
        prodiCount,
      },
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
        { success: false, error: 'Akses ditolak. Mahasiswa tidak dapat menambahkan atau mengubah data administrasi internal.' },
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
        .filter(item => item.namaMahasiswa && item.nim && item.jenisBeasiswa)
        .map(item => ({
          id: `BEA-${Date.now()}-${Math.random().toString(36).substr(2, 8)}`,
          nim: String(item.nim).trim().slice(0, 30),
          namaMahasiswa: String(item.namaMahasiswa).trim().slice(0, 150),
          prodi: session.user.role === 'PEGAWAI' ? session.user.prodi : String(item.prodi || 'D3 Teknik Informatika').slice(0, 100),
          jenisBeasiswa: String(item.jenisBeasiswa || 'Beasiswa KIP Kuliah').slice(0, 150),
          periodeTahun: String(item.periodeTahun || item.tahun || new Date().getFullYear()),
          ipk: item.ipk ? String(item.ipk).slice(0, 10) : null,
        }));

      if (validItems.length === 0) {
        return NextResponse.json({ success: false, error: 'Tidak ada data beasiswa valid yang dapat diimpor' }, { status: 400 });
      }

      const savedList = await addItems(KEYS.BEASISWA, validItems);
      return NextResponse.json({
        success: true,
        count: savedList.length,
        message: `Berhasil mengimpor ${savedList.length} data beasiswa ke Upstash Redis`
      });
    }

    if (!body.namaMahasiswa || !body.nim || !body.jenisBeasiswa) {
      return NextResponse.json(
        { success: false, error: 'Nama Mahasiswa, NIM, dan Jenis Beasiswa wajib diisi' },
        { status: 400 }
      );
    }

    const newItem = {
      id: `BEA-${Date.now()}`,
      nim: String(body.nim).trim().slice(0, 30),
      namaMahasiswa: String(body.namaMahasiswa).trim().slice(0, 150),
      prodi: session.user.role === 'PEGAWAI' ? session.user.prodi : String(body.prodi || 'D3 Teknik Informatika').slice(0, 100),
      jenisBeasiswa: String(body.jenisBeasiswa).slice(0, 150),
      periodeTahun: String(body.periodeTahun || body.tahun || new Date().getFullYear()),
      ipk: body.ipk ? String(body.ipk).slice(0, 10) : null,
    };

    const saved = await addItem(KEYS.BEASISWA, newItem);
    return NextResponse.json({ success: true, data: saved, message: 'Data penerima beasiswa berhasil ditambahkan' });
  } catch (error) {
    console.error('[API_BEASISWA_POST_ERROR]', error);
    return NextResponse.json({ success: false, error: 'Terjadi kesalahan sistem saat menyimpan data beasiswa.' }, { status: 500 });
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
      return NextResponse.json({ success: false, error: 'ID Beasiswa diperlukan' }, { status: 400 });
    }

    const list = await ensureBeasiswaData();
    const existing = list.find(item => String(item.id) === String(body.id));
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Data beasiswa tidak ditemukan.' }, { status: 404 });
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
    if (body.namaMahasiswa !== undefined) allowedUpdates.namaMahasiswa = String(body.namaMahasiswa).trim().slice(0, 150);
    if (body.prodi !== undefined) {
      allowedUpdates.prodi = session.user.role === 'PEGAWAI' ? session.user.prodi : String(body.prodi).slice(0, 100);
    }
    if (body.jenisBeasiswa !== undefined) allowedUpdates.jenisBeasiswa = String(body.jenisBeasiswa).slice(0, 150);
    if (body.periodeTahun !== undefined) allowedUpdates.periodeTahun = String(body.periodeTahun).slice(0, 10);
    if (body.ipk !== undefined) allowedUpdates.ipk = body.ipk ? String(body.ipk).slice(0, 10) : null;

    const updated = await updateItem(KEYS.BEASISWA, body.id, allowedUpdates);
    return NextResponse.json({ success: true, data: updated, message: 'Data beasiswa berhasil diperbarui' });
  } catch (error) {
    console.error('[API_BEASISWA_PUT_ERROR]', error);
    return NextResponse.json({ success: false, error: 'Terjadi kesalahan sistem saat memperbarui data beasiswa.' }, { status: 500 });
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

    const list = await ensureBeasiswaData();
    const existing = list.find(item => String(item.id) === String(id));
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Data beasiswa tidak ditemukan.' }, { status: 404 });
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

    await deleteItem(KEYS.BEASISWA, id);
    return NextResponse.json({ success: true, message: 'Data beasiswa berhasil dihapus' });
  } catch (error) {
    console.error('[API_BEASISWA_DELETE_ERROR]', error);
    return NextResponse.json({ success: false, error: 'Terjadi kesalahan sistem saat menghapus data beasiswa.' }, { status: 500 });
  }
}
