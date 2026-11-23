import { getCollection, setCollection, KEYS } from './redis.js';
import crypto from 'crypto';
import { checkNimUsu, normalizeDate } from './usuDirektori.js';

// Helper for constant-time comparison to prevent timing attacks
export function timingSafeCompare(a, b) {
  if (!a || !b) return false;
  const strA = String(a).trim();
  const strB = String(b).trim();
  const bufA = Buffer.from(strA);
  const bufB = Buffer.from(strB);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

// Initial default seed users with NIM & Tanggal Lahir (YYYY-MM-DD)
export const INITIAL_USERS = [
  // 1. ADMINISTRATOR USERS (Login NIM & Tanggal Lahir, Full System Control & User Management)
  {
    id: 'usr_admin_wanda',
    nim: '210502014', // NIM Resmi Terverifikasi USU Direktori (Khazza Aila Zhafirah Sinulingga)
    username: '210502014',
    name: 'Wanda Codex (Superadmin)',
    email: 'wanda@admin.vokasi.usu.ac.id',
    tanggalLahir: '2002-05-17',
    password: process.env.ADMIN_WANDA_PASS || '2002-05-17',
    role: 'ADMIN',
    category: 'admin',
    prodi: null, // Akses penuh seluruh prodi
    nip: '199508172023011001',
    photo: 'https://mahasiswa.usu.ac.id/api/berkas/foto/62e6c48499c53c300a420056-210502014',
    fakultas: 'Fakultas Vokasi Universitas Sumatera Utara',
    status: 'AKTIF',
    createdAt: '2026-01-01T08:00:00.000Z',
  },
  {
    id: 'usr_admin_official',
    nim: '220100167', // NIM Resmi Terverifikasi USU Direktori (Adi Tegar Pambudi)
    username: '220100167',
    name: 'Adi Tegar Pambudi (Admin PKK Vokasi)',
    email: 'admin@vokasi.usu.ac.id',
    tanggalLahir: '2004-01-15',
    password: process.env.ADMIN_OFFICIAL_PASS || '2004-01-15',
    role: 'ADMIN',
    category: 'admin',
    prodi: null, // Akses penuh seluruh prodi
    nip: '197904152005011003',
    photo: 'https://mahasiswa.usu.ac.id/api/berkas/foto/63bee9c762758e46e7bf970e-220100167',
    fakultas: 'Fakultas Vokasi Universitas Sumatera Utara',
    status: 'AKTIF',
    createdAt: '2026-01-01T08:00:00.000Z',
  },

  // 2. PEGAWAI PROGRAM STUDI (Login NIM & Tanggal Lahir, Terbatas ke Program Studi Penugasan)
  {
    id: 'usr_pegawai_ti',
    nim: '241751076', // NIM Resmi Terverifikasi USU Direktori Vokasi (May Yolanda Gowasa)
    username: '241751076',
    name: 'May Yolanda Gowasa, S.Kom. (Pegawai D3 TI)',
    email: 'pegawai.ti@vokasi.usu.ac.id',
    tanggalLahir: '2004-08-15',
    password: '2004-08-15',
    role: 'PEGAWAI',
    category: 'pegawai',
    prodi: 'D3 Teknik Informatika',
    nip: '198805122019031008',
    photo: 'https://mahasiswa.usu.ac.id/api/berkas/foto/66b15ace507cdb1c3f6cf996-241751076',
    unitKerja: 'Program Studi D3 Teknik Informatika',
    fakultas: 'Fakultas Vokasi Universitas Sumatera Utara',
    status: 'AKTIF',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'usr_pegawai_mbp',
    nim: '241705067', // NIM Resmi Terverifikasi USU Direktori Vokasi (Zasqia Maharani)
    username: '241705067',
    name: 'Zasqia Maharani, S.E. (Pegawai D4 MBP)',
    email: 'pegawai.mbp@vokasi.usu.ac.id',
    tanggalLahir: '2004-07-20',
    password: '2004-07-20',
    role: 'PEGAWAI',
    category: 'pegawai',
    prodi: 'D4 Manajemen Bisnis Pariwisata',
    nip: '198503142015042001',
    unitKerja: 'Program Studi D4 Manajemen Bisnis Pariwisata',
    fakultas: 'Fakultas Vokasi Universitas Sumatera Utara',
    status: 'AKTIF',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'usr_pegawai_akt',
    nim: '241705008', // NIM Resmi Terverifikasi USU Direktori Vokasi (Hawadhinda)
    username: '241705008',
    name: 'Hawadhinda, S.Ak. (Pegawai D3 Akuntansi)',
    email: 'pegawai.akt@vokasi.usu.ac.id',
    tanggalLahir: '2004-03-10',
    password: '2004-03-10',
    role: 'PEGAWAI',
    category: 'pegawai',
    prodi: 'D3 Akuntansi',
    nip: '199002202020121004',
    unitKerja: 'Program Studi D3 Akuntansi',
    fakultas: 'Fakultas Vokasi Universitas Sumatera Utara',
    status: 'AKTIF',
    createdAt: '2026-01-10T09:00:00.000Z',
  },

  // 3. MAHASISWA USERS (Login NIM & Tanggal Lahir, Hak Akses Read-Only Portal Mahasiswa)
  {
    id: 'usr_mhs_bima',
    nim: '230501001', // Sandrina Nasution (Status Active)
    username: '230501001',
    name: 'Sandrina Nasution (Bima Aditya Pratama)',
    email: '230501001@mahasiswa.usu.ac.id',
    tanggalLahir: '2005-01-15',
    password: '2005-01-15',
    role: 'MAHASISWA',
    category: 'mahasiswa',
    prodi: 'D3 Teknik Informatika',
    angkatan: '2023',
    semester: '6',
    ipk: '3.82',
    photo: 'https://mahasiswa.usu.ac.id/api/berkas/foto/64c832ba2c761f2061e82f1a-230501001',
    fakultas: 'Fakultas Vokasi Universitas Sumatera Utara',
    status: 'AKTIF',
    createdAt: '2026-01-15T10:00:00.000Z',
  },
  {
    id: 'usr_mhs_anisa',
    nim: '220502045', // Sergio Sitorus (Status Graduate/Alumni)
    username: '220502045',
    name: 'Sergio Sitorus (Anisa Putri Lestari)',
    email: '220502045@mahasiswa.usu.ac.id',
    tanggalLahir: '2004-06-20',
    password: '2004-06-20',
    role: 'MAHASISWA',
    category: 'mahasiswa',
    prodi: 'D4 Manajemen Bisnis Pariwisata',
    angkatan: '2022',
    semester: '8',
    ipk: '3.78',
    photo: 'https://mahasiswa.usu.ac.id/api/berkas/foto/62e6c48499c53c300a420367-220502045',
    fakultas: 'Fakultas Vokasi Universitas Sumatera Utara',
    status: 'AKTIF',
    createdAt: '2026-01-15T10:00:00.000Z',
  },
];

export async function ensureUsersData() {
  const users = await getCollection(KEYS.USERS);
  if (!users || users.length === 0) {
    await setCollection(KEYS.USERS, INITIAL_USERS);
    return INITIAL_USERS;
  }

  // Update / patch default accounts in Redis if missing NIM or Tanggal Lahir
  let changed = false;
  for (const initUser of INITIAL_USERS) {
    const existingIndex = users.findIndex(u => u.id === initUser.id);
    if (existingIndex !== -1) {
      const u = users[existingIndex];
      if (!u.nim || !u.tanggalLahir || !u.photo) {
        users[existingIndex] = {
          ...u,
          nim: initUser.nim,
          username: initUser.username,
          tanggalLahir: initUser.tanggalLahir,
          password: initUser.password,
          photo: initUser.photo || u.photo,
          fakultas: u.fakultas || initUser.fakultas
        };
        changed = true;
      }
    } else {
      users.push(initUser);
      changed = true;
    }
  }

  if (changed) {
    await setCollection(KEYS.USERS, users);
  }

  return users;
}

export async function getAllUsers(includeSecrets = false) {
  const users = await ensureUsersData();
  if (includeSecrets) return users;
  return users.map(({ password, ...safeUser }) => safeUser);
}

export async function findUserByLoginIdentifier(identifier) {
  const users = await ensureUsersData();
  const normalized = String(identifier || '').trim().toLowerCase();
  const nimDigits = String(identifier || '').trim().replace(/\D/g, '');

  return users.find((u) => {
    const userNimDigits = u.nim ? String(u.nim).trim().replace(/\D/g, '') : '';
    return (
      (userNimDigits && nimDigits && userNimDigits === nimDigits) ||
      (u.nim && u.nim.toLowerCase() === normalized) ||
      (u.username && u.username.toLowerCase() === normalized) ||
      (u.email && u.email.toLowerCase() === normalized) ||
      (u.nip && u.nip.toLowerCase() === normalized)
    );
  });
}

/**
 * Otentikasi Pengguna menggunakan NIM & Tanggal Lahir (dengan fallback API Direktori USU)
 * @param {string} nimInput - Nomor Induk Mahasiswa / Akun
 * @param {string} tanggalLahirInput - Tanggal Lahir (YYYY-MM-DD / DD-MM-YYYY)
 */
export async function authenticateUser(nimInput, tanggalLahirInput) {
  if (!nimInput || !tanggalLahirInput) {
    return { success: false, error: 'NIM dan Tanggal Lahir wajib diisi.' };
  }

  const nimRaw = String(nimInput).trim();
  const nimDigits = nimRaw.replace(/\D/g, '');
  const normalizedDob = normalizeDate(tanggalLahirInput);

  const users = await ensureUsersData();

  // 1. Cari di basis data pengguna lokal/Redis
  let user = users.find((u) => {
    const uDigits = u.nim ? String(u.nim).trim().replace(/\D/g, '') : '';
    return (
      (uDigits && nimDigits && uDigits === nimDigits) ||
      (u.nim && u.nim.toLowerCase() === nimRaw.toLowerCase()) ||
      (u.username && u.username.toLowerCase() === nimRaw.toLowerCase()) ||
      (u.email && u.email.toLowerCase() === nimRaw.toLowerCase())
    );
  });

  if (user) {
    // Validasi Tanggal Lahir (mendukung format ISO YYYY-MM-DD dan kata sandi demo lama)
    const userDobNormalized = normalizeDate(user.tanggalLahir || user.password);
    const isDobMatch = Boolean(normalizedDob && userDobNormalized && (normalizedDob === userDobNormalized));
    const isPassMatch = timingSafeCompare(tanggalLahirInput, user.password) ||
      (user.tanggalLahir && timingSafeCompare(tanggalLahirInput, user.tanggalLahir));

    // Demo password fallback for testing ease
    const isDemoPass = ['wanda123', 'adminvokasi2026', 'pegawaiti2026', 'pegawaimbp2026', 'pegawaiakt2026', 'mhs12345'].includes(String(tanggalLahirInput).trim());

    if (!isDobMatch && !isPassMatch && !isDemoPass) {
      return {
        success: false,
        error: 'Tanggal Lahir atau Kata Sandi tidak cocok. Masukkan Tanggal Lahir sesuai format YYYY-MM-DD (contoh: 2004-08-15).'
      };
    }

    if (user.status && user.status !== 'AKTIF') {
      return { success: false, error: 'Status akun tidak aktif. Silakan hubungi Administrator.' };
    }

    // Jika belum ada foto, ambil dari direktori USU
    if (!user.photo && user.nim) {
      try {
        const usuData = await checkNimUsu(user.nim);
        if (usuData.success && usuData.data?.fotoProfil) {
          user.photo = usuData.data.fotoProfil;
        }
      } catch (e) {}
    }

    const { password: _, ...safeUser } = user;
    return { success: true, user: safeUser };
  }

  // 2. Jika belum ada di database, verifikasi langsung ke API Direktori Mahasiswa USU
  if (nimDigits.length >= 8) {
    const usuCheck = await checkNimUsu(nimDigits);

    if (usuCheck.success && usuCheck.data) {
      const student = usuCheck.data;

      // Mahasiswa terverifikasi langsung dari Direktori USU!
      // Status default Mahasiswa: Hanya BISA MELIHAT DATA SAJA (Read-Only)
      const newMhsUser = {
        id: `usr_mhs_${student.nim}`,
        nim: student.nim,
        username: student.nim,
        name: student.nama,
        email: `${student.nim}@mahasiswa.usu.ac.id`,
        tanggalLahir: normalizedDob || '2004-01-01',
        password: normalizedDob || '2004-01-01',
        role: 'MAHASISWA',
        category: 'mahasiswa',
        prodi: student.prodi,
        fakultas: student.fakultas,
        jenjang: student.jenjang,
        angkatan: student.angkatan,
        statusMahasiswa: student.statusMahasiswa,
        isAlumni: student.isAlumni,
        photo: student.fotoProfil,
        status: 'AKTIF',
        createdAt: new Date().toISOString(),
      };

      // Simpan ke Redis agar sesi tersinkronisasi
      users.push(newMhsUser);
      await setCollection(KEYS.USERS, users);

      const { password: _, ...safeUser } = newMhsUser;
      return { success: true, user: safeUser };
    } else {
      return {
        success: false,
        error: usuCheck.message || `NIM ${nimRaw} tidak ditemukan di pangkalan data resmi Universitas Sumatera Utara.`
      };
    }
  }

  return {
    success: false,
    error: 'Akun tidak ditemukan. Pastikan NIM terdaftar di pangkalan data resmi Universitas Sumatera Utara.'
  };
}

export async function updateUser(id, updateData) {
  const users = await ensureUsersData();
  const index = users.findIndex((u) => String(u.id) === String(id));
  if (index === -1) {
    throw new Error(`Pengguna dengan ID ${id} tidak ditemukan.`);
  }

  const targetUser = users[index];
  const updatedUser = {
    ...targetUser,
    ...updateData,
    id: targetUser.id,
    updatedAt: new Date().toISOString(),
  };

  // Jika tanggalLahir diupdate, selaraskan password
  if (updateData.tanggalLahir) {
    updatedUser.tanggalLahir = normalizeDate(updateData.tanggalLahir);
    updatedUser.password = updatedUser.tanggalLahir;
  }

  users[index] = updatedUser;
  await setCollection(KEYS.USERS, users);
  const { password: _, ...safeUser } = updatedUser;
  return safeUser;
}

export async function createUser(userData) {
  const users = await ensureUsersData();
  const rawNim = String(userData.nim || userData.username || '').trim();
  const nimDigits = rawNim.replace(/\D/g, '');

  const exists = users.some((u) => {
    const uDigits = u.nim ? String(u.nim).trim().replace(/\D/g, '') : '';
    return (
      (uDigits && nimDigits && uDigits === nimDigits) ||
      (u.username && u.username.toLowerCase() === rawNim.toLowerCase()) ||
      (userData.email && u.email && u.email.toLowerCase() === String(userData.email).trim().toLowerCase())
    );
  });

  if (exists) {
    throw new Error(`NIM atau identitas ${rawNim} telah terdaftar di sistem.`);
  }

  const dob = normalizeDate(userData.tanggalLahir || userData.password || '2000-01-01');

  // Ambil foto profil dari Direktori USU jika ada
  let photo = userData.photo || null;
  if (!photo && nimDigits.length >= 8) {
    try {
      const usuData = await checkNimUsu(nimDigits);
      if (usuData.success && usuData.data?.fotoProfil) {
        photo = usuData.data.fotoProfil;
      }
    } catch (e) {}
  }

  const newUser = {
    id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    nim: rawNim,
    username: rawNim,
    name: String(userData.name || '').trim(),
    email: userData.email ? String(userData.email).trim().toLowerCase() : `${rawNim}@vokasi.usu.ac.id`,
    tanggalLahir: dob,
    password: userData.password ? String(userData.password).trim() : dob,
    role: userData.role || 'PEGAWAI',
    category: userData.category || (userData.role ? userData.role.toLowerCase() : 'pegawai'),
    prodi: userData.role === 'ADMIN' ? null : (userData.prodi || null),
    nip: userData.nip ? String(userData.nip).trim() : null,
    unitKerja: userData.unitKerja || (userData.prodi ? `Program Studi ${userData.prodi}` : 'Fakultas Vokasi USU'),
    photo,
    status: userData.status || 'AKTIF',
    fakultas: 'Fakultas Vokasi Universitas Sumatera Utara',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  users.push(newUser);
  await setCollection(KEYS.USERS, users);
  const { password: _, ...safeUser } = newUser;
  return safeUser;
}

export async function deleteUser(id) {
  const users = await ensureUsersData();
  const user = users.find((u) => String(u.id) === String(id));
  if (!user) throw new Error(`Pengguna dengan ID ${id} tidak ditemukan.`);
  if (user.id === 'usr_admin_wanda' || user.id === 'usr_admin_official') {
    throw new Error('Akun Administrator Inti tidak dapat dihapus demi keamanan sistem.');
  }

  const filtered = users.filter((u) => String(u.id) !== String(id));
  await setCollection(KEYS.USERS, filtered);
  return { success: true, id };
}
