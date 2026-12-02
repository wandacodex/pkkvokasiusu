import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/src/lib/auth';
import { getAllUsers, createUser, updateUser, deleteUser } from '@/src/lib/userData';
import { isStaffRole, normalizeNip } from '@/src/lib/staffIdentity';
import { PRODI_LIST } from '@/src/lib/mockData';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ success: false, error: 'Akses ditolak. Silakan login terlebih dahulu.' }, { status: 401 });
    }

    // Hanya Admin yang dapat mengelola akun pengguna
    if (session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { success: false, error: 'Akses ditolak. Pengelolaan akun pengguna hanya dapat diakses oleh Administrator.' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const prodi = searchParams.get('prodi');
    const q = searchParams.get('q')?.toLowerCase();

    let users = await getAllUsers(false); // exclude secrets

    if (category && category !== 'Semua') {
      users = users.filter((u) => u.category === category);
    }

    if (prodi && prodi !== 'Semua') {
      users = users.filter((u) => u.prodi === prodi);
    }

    if (q) {
      users = users.filter(
        (u) =>
          u.name?.toLowerCase().includes(q) ||
          u.username?.toLowerCase().includes(q) ||
          u.email?.toLowerCase().includes(q) ||
          u.nim?.toLowerCase().includes(q) ||
          u.nip?.toLowerCase().includes(q) ||
          u.prodi?.toLowerCase().includes(q)
      );
    }

    return NextResponse.json({
      success: true,
      data: users,
      total: users.length,
      prodiList: PRODI_LIST,
    });
  } catch (error) {
    console.error('[API_USERS_GET_ERROR]', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user || session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { success: false, error: 'Akses ditolak. Hanya Administrator yang dapat mendaftarkan akun baru.' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const nimVal = body.nim || body.username || '';
    const dobOrPass = body.tanggalLahir || body.password || '';

    const validCategory = ['admin', 'pegawai', 'mahasiswa'].includes(body.category);
    if (!body.name || !dobOrPass || !validCategory) {
      return NextResponse.json(
        { success: false, error: 'Nama, Tanggal Lahir / Kata Sandi, dan Kategori Pengguna wajib diisi' },
        { status: 400 }
      );
    }

    if (body.category === 'mahasiswa' && !nimVal) {
      return NextResponse.json(
        { success: false, error: 'NIM mahasiswa wajib diisi.' },
        { status: 400 }
      );
    }

    // Role mapping
    let role = 'MAHASISWA';
    if (body.category === 'admin') role = 'ADMIN';
    if (body.category === 'pegawai') role = 'PEGAWAI';

    const nip = normalizeNip(body.nip);
    if (isStaffRole(role) && !nip) {
      return NextResponse.json(
        { success: false, error: 'NIP admin dan pegawai wajib berisi 14, 16, atau 18 digit.' },
        { status: 400 }
      );
    }

    // Pegawai wajib terhubung dengan Program Studi
    if (role === 'PEGAWAI' && !body.prodi) {
      return NextResponse.json(
        { success: false, error: 'Akun pegawai wajib dikaitkan dengan Program Studi (Prodi) yang menjadi tanggung jawabnya.' },
        { status: 400 }
      );
    }

    const userData = {
      nim: String(nimVal).trim(),
      username: String(nimVal).trim(),
      name: String(body.name).trim(),
      email: body.email ? String(body.email).trim().toLowerCase() : `${nip || nimVal}@vokasi.usu.ac.id`,
      tanggalLahir: String(dobOrPass).trim(),
      password: String(body.password || dobOrPass).trim(),
      role: role,
      category: body.category,
      prodi: role === 'ADMIN' ? null : (body.prodi || null),
      nip: nip || null,
      unitKerja: body.unitKerja || (body.prodi ? `Program Studi ${body.prodi}` : 'Fakultas Vokasi USU'),
      status: body.status || 'AKTIF',
    };

    const newUser = await createUser(userData);
    return NextResponse.json({
      success: true,
      data: newUser,
      message: `Akun ${newUser.category.toUpperCase()} (${newUser.name}) berhasil didaftarkan!`,
    });
  } catch (error) {
    console.error('[API_USERS_POST_ERROR]', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

export async function PUT(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user || session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { success: false, error: 'Akses ditolak. Hanya Administrator yang dapat memperbarui data pengguna & hak akses.' },
        { status: 403 }
      );
    }

    const body = await request.json();
    if (!body.id) {
      return NextResponse.json({ success: false, error: 'ID Pengguna wajib disertakan' }, { status: 400 });
    }

    const allowedUpdates = {};
    if (body.name !== undefined) allowedUpdates.name = String(body.name).trim();
    if (body.email !== undefined) allowedUpdates.email = String(body.email).trim().toLowerCase();
    if (body.prodi !== undefined) allowedUpdates.prodi = body.prodi === 'Semua' ? null : body.prodi;
    if (body.unitKerja !== undefined) allowedUpdates.unitKerja = String(body.unitKerja);
    if (body.nim !== undefined) allowedUpdates.nim = String(body.nim).trim();
    if (body.nip !== undefined) allowedUpdates.nip = String(body.nip ?? '').trim();
    if (body.status !== undefined) allowedUpdates.status = body.status;
    if (body.role !== undefined) allowedUpdates.role = body.role;
    if (body.category !== undefined) allowedUpdates.category = body.category;
    if (body.tanggalLahir !== undefined && String(body.tanggalLahir).trim()) {
      allowedUpdates.tanggalLahir = String(body.tanggalLahir).trim();
    }
    if (body.password && String(body.password).trim()) {
      allowedUpdates.password = String(body.password).trim();
    }

    const updated = await updateUser(body.id, allowedUpdates);
    return NextResponse.json({
      success: true,
      data: updated,
      message: `Pengaturan hak akses & profil untuk ${updated.name} berhasil diperbarui!`,
    });
  } catch (error) {
    console.error('[API_USERS_PUT_ERROR]', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

export async function DELETE(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user || session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { success: false, error: 'Akses ditolak. Hanya Administrator yang dapat menghapus akun pengguna.' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ success: false, error: 'Parameter ID pengguna diperlukan' }, { status: 400 });
    }

    await deleteUser(id);
    return NextResponse.json({ success: true, message: 'Akun pengguna berhasil dihapus dari sistem.' });
  } catch (error) {
    console.error('[API_USERS_DELETE_ERROR]', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
