/**
 * Integrasi Resmi API Direktori Mahasiswa Universitas Sumatera Utara (USU)
 * Endpoint: https://direktori.usu.ac.id/student/search?q={NIM}
 */

export const USU_DIREKTORI_API = 'https://direktori.usu.ac.id/student/search';

/**
 * Normalisasi format tanggal lahir ke YYYY-MM-DD
 * Mendukung input: YYYY-MM-DD, DD-MM-YYYY, DD/MM/YYYY, DDMMYYYY
 */
export function normalizeDate(input) {
  if (!input) return '';
  const str = String(input).trim().replace(/[/.]/g, '-');

  // Format YYYY-MM-DD
  if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(str)) {
    const [y, m, d] = str.split('-');
    return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }

  // Format DD-MM-YYYY
  if (/^\d{1,2}-\d{1,2}-\d{4}$/.test(str)) {
    const [d, m, y] = str.split('-');
    return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }

  // Format DDMMYYYY (8 digits)
  if (/^\d{8}$/.test(str)) {
    const d = str.slice(0, 2);
    const m = str.slice(2, 4);
    const y = str.slice(4, 8);
    return `${y}-${m}-${d}`;
  }

  return str;
}

/**
 * Verifikasi NIM langsung ke API Direktori USU
 * @param {string} nim - Nomor Induk Mahasiswa USU
 * @returns {Promise<{success: boolean, data?: object, message?: string}>}
 */
export async function checkNimUsu(nim) {
  const nimClean = String(nim || '').trim().replace(/\D/g, '');

  if (!nimClean || nimClean.length < 8) {
    return {
      success: false,
      message: 'Format NIM tidak valid (harus 8-10 digit angka resmi USU)!'
    };
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);

    const response = await fetch(`${USU_DIREKTORI_API}?q=${encodeURIComponent(nimClean)}`, {
      signal: controller.signal,
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'PKK-Vokasi-USU-Auth/1.0',
      },
    });

    clearTimeout(timeout);

    if (!response.ok) {
      throw new Error(`Direktori USU merespons HTTP ${response.status}`);
    }

    const result = await response.json();

    if (!result.data || !Array.isArray(result.data) || result.data.length === 0) {
      return {
        success: false,
        message: `NIM ${nimClean} tidak ditemukan di pangkalan data Universitas Sumatera Utara!`
      };
    }

    // Cari item yang persis cocok dengan NIM (karena q bisa mengembalikan prefix)
    const exactMatch = result.data.find(item => item.nim === nimClean) || result.data[0];

    // Ekstrak angkatan dari 2 digit pertama NIM
    const angkatan = '20' + exactMatch.nim.substring(0, 2);
    const isAlumni = exactMatch.status === 'graduate';

    return {
      success: true,
      data: {
        nama: exactMatch.name ? exactMatch.name.trim() : 'Mahasiswa USU',
        nim: exactMatch.nim,
        fakultas: exactMatch.faculty_name || 'Fakultas Vokasi',
        prodi: exactMatch.major_name || 'Program Studi',
        jenjang: exactMatch.education_level || 'D-3 / D-4',
        angkatan: angkatan,
        statusMahasiswa: exactMatch.status || 'active', // "active" atau "graduate"
        isAlumni: isAlumni,
        fotoProfil: exactMatch.photo || null
      }
    };
  } catch (error) {
    console.warn('[CHECK_NIM_USU_ERROR]', error.message);
    return {
      success: false,
      error: error.message,
      message: 'Gagal menghubungi server Direktori Mahasiswa USU. Periksa koneksi internet.'
    };
  }
}
