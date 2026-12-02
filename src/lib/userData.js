import { getCollection, setCollection, KEYS } from './redis.js';
import crypto from 'crypto';
import { checkNimUsu, normalizeDate } from './usuDirektori.js';
import { isStaffRole, normalizeNip } from './staffIdentity.js';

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

  let changed = false;
  for (const seedUser of INITIAL_USERS) {
    const existing = users.find(user => user.id === seedUser.id);
    if (!existing) {
      users.push({ ...seedUser });
      changed = true;
      continue;
    }

    const fields = isStaffRole(existing.role) ? ['nip', 'photo', 'fakultas'] : ['nim', 'username', 'photo', 'fakultas'];
    for (const field of fields) {
      if (!existing[field] && seedUser[field]) {
        existing[field] = seedUser[field];
        changed = true;
      }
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

function normalizeBirthDate(value) {
  const normalized = normalizeDate(value);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(normalized)) return '';
  const date = new Date(normalized + 'T00:00:00Z');
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === normalized ? normalized : '';
}

function birthDateIsInNip(nip, birthDate) {
  const [year, month, day] = birthDate.split('-');
  if (nip.includes(year + month + day) || nip.includes(day + month + year)) return true;
  if (nip.length !== 16) return false;
  const encodedDate = nip.slice(6, 12);
  return [day, String(Number(day) + 40)].some(value => encodedDate === value + month + year.slice(2));
}

function independentPassword(user, nip, birthDate) {
  const password = String(user.password ?? '').trim();
  return password && password !== nip && normalizeBirthDate(password) !== birthDate ? password : '';
}

export async function authenticateUser(nipInput, credentialInput) {
  const nip = normalizeNip(nipInput);
  const failure = { success: false, error: 'NIP atau kredensial tidak sesuai dengan akun pengelola.' };
  if (!nip || !credentialInput) return failure;

  const users = await ensureUsersData();
  const matches = users.filter(user => isStaffRole(user.role) && normalizeNip(user.nip) === nip);
  const [user] = matches;
  if (matches.length !== 1 || user.status !== 'AKTIF') return failure;

  const birthDate = normalizeBirthDate(user.tanggalLahir);
  const canUseBirthDate = birthDate && !birthDateIsInNip(nip, birthDate);
  const password = independentPassword(user, nip, birthDate);
  const passwordAllowed = canUseBirthDate || password.length >= 12;
  const dateMatches = canUseBirthDate && timingSafeCompare(normalizeBirthDate(credentialInput), birthDate);
  if (!dateMatches && !(passwordAllowed && timingSafeCompare(credentialInput, password))) return failure;

  const { password: _, ...safeUser } = user;
  return { success: true, user: safeUser };
}

function validateStaffIdentity(user, users) {
  const nip = normalizeNip(user.nip);
  if (!nip) throw new Error('NIP admin dan pegawai wajib berisi 14, 16, atau 18 digit.');
  const birthDate = normalizeBirthDate(user.tanggalLahir);
  if (!birthDate) throw new Error('Tanggal lahir admin atau pegawai tidak valid.');
  if (birthDateIsInNip(nip, birthDate) && independentPassword(user, nip, birthDate).length < 12) {
    throw new Error('Gunakan kata sandi terpisah minimal 12 karakter jika tanggal lahir tercantum di NIP.');
  }
  if (users.some(existing => existing.id !== user.id && isStaffRole(existing.role) && normalizeNip(existing.nip) === nip)) {
    throw new Error('NIP sudah digunakan oleh akun pengelola lain.');
  }
  user.nip = nip;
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
    const wasUsingDate = !targetUser.password || normalizeDate(targetUser.password) === normalizeDate(targetUser.tanggalLahir);
    if (!updateData.password && wasUsingDate) updatedUser.password = updatedUser.tanggalLahir;
  }

  if (isStaffRole(updatedUser.role)) validateStaffIdentity(updatedUser, users);

  users[index] = updatedUser;
  await setCollection(KEYS.USERS, users);
  const { password: _, ...safeUser } = updatedUser;
  return safeUser;
}

export async function createUser(userData) {
  const users = await ensureUsersData();
  const rawNim = String(userData.nim || userData.username || '').trim();
  const nimDigits = rawNim.replace(/\D/g, '');
  const staff = isStaffRole(userData.role || 'PEGAWAI');

  const exists = users.some((u) => {
    const uDigits = u.nim ? String(u.nim).trim().replace(/\D/g, '') : '';
    return (
      (uDigits && nimDigits && uDigits === nimDigits) ||
      (rawNim && u.username && u.username.toLowerCase() === rawNim.toLowerCase()) ||
      (userData.email && u.email && u.email.toLowerCase() === String(userData.email).trim().toLowerCase())
    );
  });

  if (exists) {
    throw new Error(`NIM atau identitas ${rawNim} telah terdaftar di sistem.`);
  }

  const dob = normalizeDate(userData.tanggalLahir || userData.password || (staff ? '' : '2000-01-01'));
  const username = rawNim || normalizeNip(userData.nip);

  // Ambil foto profil dari Direktori USU jika ada
  let photo = userData.photo || null;
  if (!staff && !photo && nimDigits.length >= 8) {
    try {
      const usuData = await checkNimUsu(nimDigits);
      if (usuData.success && usuData.data?.fotoProfil) {
        photo = usuData.data.fotoProfil;
      }
    } catch (e) {}
  }

  const newUser = {
    id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    nim: rawNim || null,
    username,
    name: String(userData.name || '').trim(),
    email: userData.email ? String(userData.email).trim().toLowerCase() : `${username}@vokasi.usu.ac.id`,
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

  if (staff) validateStaffIdentity(newUser, users);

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
