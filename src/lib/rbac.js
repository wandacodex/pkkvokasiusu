import { getServerSession } from 'next-auth/next';
import { authOptions } from './auth.js';
import { NextResponse } from 'next/server.js';

/**
 * Mendapatkan sesi server NextAuth saat ini
 */
export async function getAuthSession() {
  return await getServerSession(authOptions);
}

/**
 * Validasi Role-Based Access Control (RBAC) & Data-Level Access Control (DLAC)
 * @param {object} session - Session user NextAuth
 * @param {string|null} targetProdi - Program studi target yang ingin diakses/diubah
 * @param {string} action - 'read' | 'create' | 'update' | 'delete' | 'admin'
 */
export function validateAccess(session, targetProdi = null, action = 'read') {
  if (!session || !session.user) {
    return {
      allowed: false,
      status: 401,
      error: 'Akses ditolak. Silakan login terlebih dahulu untuk mengakses layanan ini.',
    };
  }

  const role = session.user.role;
  const userProdi = session.user.prodi;

  // 1. ADMIN memiliki akses penuh ke seluruh data dan seluruh Program Studi
  if (role === 'ADMIN') {
    return {
      allowed: true,
      role: 'ADMIN',
      userProdi: null,
      effectiveProdi: targetProdi || null,
    };
  }

  // Tindakan khusus admin (misalnya kelola user, master data) ditolak untuk non-admin
  if (action === 'admin') {
    return {
      allowed: false,
      status: 403,
      error: 'Akses ditolak. Tindakan ini hanya dapat dilakukan oleh Administrator.',
    };
  }

  // 2. PEGAWAI: Dibatasi ketat hanya pada Program Studi yang menjadi tanggung jawabnya
  if (role === 'PEGAWAI') {
    if (!userProdi) {
      return {
        allowed: false,
        status: 403,
        error: 'Akun pegawai belum dikaitkan dengan Program Studi. Hubungi Administrator.',
      };
    }

    // Jika pegawai mencoba mengakses prodi lain (Data-Level Access Control)
    if (targetProdi && targetProdi !== 'Semua' && targetProdi !== userProdi) {
      return {
        allowed: false,
        status: 403,
        error: `Akses ditolak (Data-Level Access Control). Anda hanya berwenang mengakses data Program Studi "${userProdi}".`,
      };
    }

    return {
      allowed: true,
      role: 'PEGAWAI',
      userProdi: userProdi,
      effectiveProdi: userProdi, // otomatis dikunci ke prodi pegawai
    };
  }

  // 3. MAHASISWA: Hanya akses baca (read) atau layanan mahasiswa. Tidak boleh modifikasi internal.
  if (role === 'MAHASISWA') {
    if (action !== 'read') {
      return {
        allowed: false,
        status: 403,
        error: 'Akses ditolak. Mahasiswa tidak dapat melihat atau mengubah data administrasi internal.',
      };
    }

    return {
      allowed: true,
      role: 'MAHASISWA',
      userProdi: userProdi,
      effectiveProdi: targetProdi || userProdi || null,
    };
  }

  return {
    allowed: false,
    status: 403,
    error: 'Hak akses tidak dikenali.',
  };
}

/**
 * Filter data array secara otomatis berdasarkan hak akses Program Studi pengguna
 */
export function applyDataLevelAccessFilter(items, session, requestedProdi = null) {
  if (!Array.isArray(items)) return [];

  // Jika belum login atau publik
  if (!session || !session.user) {
    if (requestedProdi && requestedProdi !== 'Semua') {
      return items.filter((item) => item.prodi === requestedProdi);
    }
    return items;
  }

  const role = session.user.role;
  const userProdi = session.user.prodi;

  // Admin dapat memfilter ke prodi tertentu atau melihat semua
  if (role === 'ADMIN') {
    if (requestedProdi && requestedProdi !== 'Semua') {
      return items.filter((item) => item.prodi === requestedProdi);
    }
    return items;
  }

  // Pegawai WAJIB difilter ke prodinya sendiri (backend enforcement)
  if (role === 'PEGAWAI') {
    return items.filter((item) => item.prodi === userProdi);
  }

  // Mahasiswa default
  if (requestedProdi && requestedProdi !== 'Semua') {
    return items.filter((item) => item.prodi === requestedProdi);
  }
  return items;
}
