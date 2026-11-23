import { getCollection, setCollection, KEYS } from './redis.js';

export const OFFICIAL_SOURCES = [
  {
    id: 'DIRPP',
    name: 'Direktorat Prestasi, Relasi, dan Pengembangan (DIRPP USU)',
    shortName: 'DIRPP USU',
    url: 'https://dirpp.usu.ac.id/id',
    deskripsi: 'Pengembangan prestasi, kompetisi kejuaraan mahasiswa, kerja sama industri, dan MBKM.',
  },
  {
    id: 'DITMAWALUMNI',
    name: 'Direktorat Kemahasiswaan dan Alumni (DITMAWALUMNI USU)',
    shortName: 'DITMAWALUMNI USU',
    url: 'https://ditmawalumni.usu.ac.id/id',
    deskripsi: 'Program Kreativitas Mahasiswa (PKM), beasiswa mitra & internal, karier, dan pembinaan ormawa.',
  },
  {
    id: 'DITPLM',
    name: 'Direktorat Pembelajaran dan Layanan Mahasiswa (DITPLM USU)',
    shortName: 'DITPLM USU',
    url: 'https://ditplm.usu.ac.id/id',
    deskripsi: 'Layanan administrasi mahasiswa, verifikasi bantuan KIP Kuliah, dan tata kelola pembelajaran terpadu.',
  },
];

export const KEGIATAN_CATEGORIES = [
  'Kompetisi & Perlombaan',
  'Program Kreativitas Mahasiswa (PKM)',
  'Beasiswa & Bantuan Pendidikan',
  'Pengembangan Mahasiswa',
  'Pengumuman & Seleksi',
  'Sosialisasi & Workshop',
  'Kebijakan & Regulasi',
];

export const INITIAL_KEGIATAN = [
  // 1. DITMAWALUMNI USU: PKM & PIMNAS
  {
    id: 'keg_ditmawa_pkm_2026',
    judul: 'Seleksi Ide & Pendampingan Proposal Program Kreativitas Mahasiswa (PKM) 8 Bidang Menuju PIMNAS 39',
    deskripsi: 'DITMAWALUMNI USU membuka pendaftaran seleksi gagasan inovatif mahasiswa untuk 8 bidang PKM (PKM-RE, PKM-RSH, PKM-K, PKM-PM, PKM-PI, PKM-KC, PKM-KI, PKM-VGK) dengan bimbingan intensif dosen reviewer nasional.',
    kategori: 'Program Kreativitas Mahasiswa (PKM)',
    tahun: 2026,
    tanggalPelaksanaan: '2026-03-10 s.d. 2026-04-15',
    batasPendaftaran: '2026-03-25',
    penyelenggara: 'Direktorat Kemahasiswaan dan Alumni USU & Belmawa Kemendikbudristek',
    sumberId: 'DITMAWALUMNI',
    sumberNama: 'DITMAWALUMNI USU',
    sumberUrl: 'https://ditmawalumni.usu.ac.id/id',
    lokasi: 'Auditorium USU & Daring melalui SIMBELMAWA',
    tautanPendaftaran: 'https://ditmawalumni.usu.ac.id/id',
    status: 'Aktif',
    isArchived: false,
    createdAt: '2026-02-01T08:00:00.000Z',
  },
  {
    id: 'keg_ditmawa_tot_pkm_2025',
    judul: 'Training of Trainer (ToT) Pendampingan Proposal PKM Vokasi USU',
    deskripsi: 'Penguatan kapasitas dosen pembimbing PKM di lingkungan Fakultas Vokasi guna meningkatkan rasio kelolosan pendanaan proposal dan medali PIMNAS.',
    kategori: 'Program Kreativitas Mahasiswa (PKM)',
    tahun: 2025,
    tanggalPelaksanaan: '2025-11-14',
    batasPendaftaran: '2025-11-10',
    penyelenggara: 'Direktorat Kemahasiswaan dan Alumni USU',
    sumberId: 'DITMAWALUMNI',
    sumberNama: 'DITMAWALUMNI USU',
    sumberUrl: 'https://ditmawalumni.usu.ac.id/id',
    lokasi: 'Aula Fakultas Vokasi USU',
    tautanPendaftaran: 'https://ditmawalumni.usu.ac.id/id',
    status: 'Arsip',
    isArchived: true,
    createdAt: '2025-10-20T08:00:00.000Z',
  },

  // 2. DIRPP USU: Kompetisi & Prestasi
  {
    id: 'keg_dirpp_kgsi_2026',
    judul: 'Kompetisi Gagasan Sosial Inovatif (KGSI) Mahasiswa USU x Australia Awards',
    deskripsi: 'Ajang kompetisi gagasan dan karya tulis sosial inovatif bertaraf nasional bagi mahasiswa aktif USU yang diselenggarakan bekerja sama dengan Kedutaan Besar Australia dan Narasi.',
    kategori: 'Kompetisi & Perlombaan',
    tahun: 2026,
    tanggalPelaksanaan: '2026-05-18 s.d. 2026-05-20',
    batasPendaftaran: '2026-04-30',
    penyelenggara: 'Direktorat Prestasi, Relasi, dan Pengembangan (DIRPP USU)',
    sumberId: 'DIRPP',
    sumberNama: 'DIRPP USU',
    sumberUrl: 'https://dirpp.usu.ac.id/id',
    lokasi: 'Gelanggang Mahasiswa USU & Kanal YouTube USU Official',
    tautanPendaftaran: 'https://dirpp.usu.ac.id/id',
    status: 'Aktif',
    isArchived: false,
    createdAt: '2026-02-15T09:00:00.000Z',
  },
  {
    id: 'keg_dirpp_insentif_2026',
    judul: 'Pengajuan Fasilitasi Insentif Prestasi Mahasiswa Juara Kompetisi Nasional & Internasional Periode 2026',
    deskripsi: 'Program apresiasi pendanaan dan konversi SKS bagi mahasiswa USU peraih medali/juara pada ajang kejuaraan Puspresnas, Kemendikbudristek, dan kompetisi bergengsi internasional terindeks.',
    kategori: 'Pengembangan Mahasiswa',
    tahun: 2026,
    tanggalPelaksanaan: '2026-01-15 s.d. 2026-11-30',
    batasPendaftaran: '2026-11-15',
    penyelenggara: 'Direktorat Prestasi, Relasi, dan Pengembangan (DIRPP USU)',
    sumberId: 'DIRPP',
    sumberNama: 'DIRPP USU',
    sumberUrl: 'https://dirpp.usu.ac.id/id',
    lokasi: 'Subdirektorat Prestasi DIRPP Gedung Biro Pusat USU',
    tautanPendaftaran: 'https://dirpp.usu.ac.id/id',
    status: 'Aktif',
    isArchived: false,
    createdAt: '2026-01-10T10:00:00.000Z',
  },
  {
    id: 'keg_dirpp_magang_inalum_2025',
    judul: 'Rekrutmen Program Magang Bersertifikat Industri PT Inalum - DIRPP USU',
    deskripsi: 'Peluang magang kerja profesional 6 bulan bagi mahasiswa semester akhir program diploma dan sarjana terapan vokasi di fasilitas peleburan aluminium PT Inalum Kuala Tanjung.',
    kategori: 'Pengembangan Mahasiswa',
    tahun: 2025,
    tanggalPelaksanaan: '2025-08-01 s.d. 2026-01-31',
    batasPendaftaran: '2025-07-15',
    penyelenggara: 'DIRPP USU & PT Indonesia Asahan Aluminium',
    sumberId: 'DIRPP',
    sumberNama: 'DIRPP USU',
    sumberUrl: 'https://dirpp.usu.ac.id/id',
    lokasi: 'PT Inalum Kuala Tanjung, Kab. Batu Bara',
    tautanPendaftaran: 'https://dirpp.usu.ac.id/id',
    status: 'Arsip',
    isArchived: true,
    createdAt: '2025-06-20T08:00:00.000Z',
  },

  // 3. DITPLM USU: Beasiswa & Layanan Mahasiswa
  {
    id: 'keg_ditplm_kipk_verif_2026',
    judul: 'Verifikasi Berkas & Evaluasi IPK Mahasiswa Penerima Bantuan KIP Kuliah Semester Genap T.A. 2025/2026',
    deskripsi: 'Pemeriksaan kepatuhan IPK minimum 3.00 dan keaktifan registrasi akademik bagi seluruh mahasiswa penerima program KIP Kuliah dan ADik Afirmasi Pendidikan Tinggi.',
    kategori: 'Beasiswa & Bantuan Pendidikan',
    tahun: 2026,
    tanggalPelaksanaan: '2026-03-01 s.d. 2026-03-20',
    batasPendaftaran: '2026-03-15',
    penyelenggara: 'Direktorat Pembelajaran dan Layanan Mahasiswa (DITPLM USU)',
    sumberId: 'DITPLM',
    sumberNama: 'DITPLM USU',
    sumberUrl: 'https://ditplm.usu.ac.id/id',
    lokasi: 'Unit Layanan Terpadu (ULT) DITPLM Gedung Biro Pusat Administrasi USU',
    tautanPendaftaran: 'https://ditplm.usu.ac.id/id',
    status: 'Aktif',
    isArchived: false,
    createdAt: '2026-02-10T11:00:00.000Z',
  },
  {
    id: 'keg_ditplm_finansial_2026',
    judul: 'Workshop Literasi Finansial & Manajemen Biaya Hidup Mahasiswa Penerima Beasiswa',
    deskripsi: 'Pelatihan pembinaan karakter dan pengelolaan dana pendidikan bagi mahasiswa penerima beasiswa kerja sama DITPLM USU bersama Otoritas Jasa Keuangan (OJK).',
    kategori: 'Sosialisasi & Workshop',
    tahun: 2026,
    tanggalPelaksanaan: '2026-04-18',
    batasPendaftaran: '2026-04-12',
    penyelenggara: 'Direktorat Pembelajaran dan Layanan Mahasiswa (DITPLM USU)',
    sumberId: 'DITPLM',
    sumberNama: 'DITPLM USU',
    sumberUrl: 'https://ditplm.usu.ac.id/id',
    lokasi: 'Aula Prof. Suhadji Hadibroto USU & Zoom Webinar',
    tautanPendaftaran: 'https://ditplm.usu.ac.id/id',
    status: 'Aktif',
    isArchived: false,
    createdAt: '2026-02-18T09:30:00.000Z',
  },
  {
    id: 'keg_ditmawa_bca_2026',
    judul: 'Pembukaan Pendaftaran Beasiswa Bakti BCA Tahun Akademik 2026/2027',
    deskripsi: 'Program bantuan dana UKT dan tunjangan pengembangan kepemimpinan dari PT Bank Central Asia Tbk untuk mahasiswa vokasi dan sarjana aktif berprestasi.',
    kategori: 'Beasiswa & Bantuan Pendidikan',
    tahun: 2026,
    tanggalPelaksanaan: '2026-05-01 s.d. 2026-05-30',
    batasPendaftaran: '2026-05-20',
    penyelenggara: 'DITMAWALUMNI USU x BCA Foundation',
    sumberId: 'DITMAWALUMNI',
    sumberNama: 'DITMAWALUMNI USU',
    sumberUrl: 'https://ditmawalumni.usu.ac.id/id',
    lokasi: 'Portal Daring Ditmawalumni USU',
    tautanPendaftaran: 'https://ditmawalumni.usu.ac.id/id',
    status: 'Aktif',
    isArchived: false,
    createdAt: '2026-02-20T10:00:00.000Z',
  },
  {
    id: 'keg_ditmawa_ilcap_2025',
    judul: 'Pelatihan Persiapan Karier & Studi Lanjut ILCAP USU Batch IV',
    deskripsi: 'Workshop pembekalan CV ATS-friendly, wawancara kerja, dan strategi meraih beasiswa pascasarjana bagi calon lulusan dan alumni baru vokasi USU.',
    kategori: 'Sosialisasi & Workshop',
    tahun: 2025,
    tanggalPelaksanaan: '2025-10-25',
    batasPendaftaran: '2025-10-20',
    penyelenggara: 'DITMAWALUMNI USU Career Development Center',
    sumberId: 'DITMAWALUMNI',
    sumberNama: 'DITMAWALUMNI USU',
    sumberUrl: 'https://ditmawalumni.usu.ac.id/id',
    lokasi: 'Gedung Pusat Bahasa USU',
    tautanPendaftaran: 'https://ditmawalumni.usu.ac.id/id',
    status: 'Arsip',
    isArchived: true,
    createdAt: '2025-09-15T08:00:00.000Z',
  },
  {
    id: 'keg_dirpp_regulasi_mbkm_2025',
    judul: 'Sosialisasi Petunjuk Teknis Rekognisi 20 SKS Program MBKM & Magang Mandiri Vokasi',
    deskripsi: 'Penjelasan tata cara konversi mata kuliah, penilaian magang industri, dan verifikasi sertifikat kompetensi bagi mahasiswa vokasi USU.',
    kategori: 'Kebijakan & Regulasi',
    tahun: 2025,
    tanggalPelaksanaan: '2025-08-28',
    batasPendaftaran: '2025-08-26',
    penyelenggara: 'Direktorat Prestasi, Relasi, dan Pengembangan (DIRPP USU)',
    sumberId: 'DIRPP',
    sumberNama: 'DIRPP USU',
    sumberUrl: 'https://dirpp.usu.ac.id/id',
    lokasi: 'Gedung Digital Learning Center Building (DLCB) USU Lt. 5',
    tautanPendaftaran: 'https://dirpp.usu.ac.id/id',
    status: 'Arsip',
    isArchived: true,
    createdAt: '2025-08-01T08:00:00.000Z',
  },
];

export async function ensureKegiatanData() {
  const data = await getCollection(KEYS.KEGIATAN);
  if (!data || data.length === 0) {
    await setCollection(KEYS.KEGIATAN, INITIAL_KEGIATAN);
    return INITIAL_KEGIATAN;
  }
  return data;
}

/**
 * Sinkronisasi data kegiatan resmi:
 * Memastikan semua item resmi dari INITIAL_KEGIATAN ada di Redis tanpa duplikasi (deduplication by ID/judul).
 */
export async function syncOfficialKegiatan() {
  const existingList = await ensureKegiatanData();
  let addedCount = 0;
  let updatedCount = 0;

  const currentMap = new Map();
  existingList.forEach((item) => {
    // Normalisasi kunci deduplikasi: ID atau kombinasi judul + penyelenggara
    const key = item.id || `${item.judul.toLowerCase()}_${item.tahun}`;
    currentMap.set(key, item);
  });

  INITIAL_KEGIATAN.forEach((officialItem) => {
    const key = officialItem.id || `${officialItem.judul.toLowerCase()}_${officialItem.tahun}`;
    if (!currentMap.has(key)) {
      currentMap.set(key, { ...officialItem, updatedAt: new Date().toISOString() });
      addedCount++;
    } else {
      // Perbarui metadata resmi jika ada perubahan
      const existing = currentMap.get(key);
      currentMap.set(key, {
        ...existing,
        sumberUrl: officialItem.sumberUrl,
        sumberNama: officialItem.sumberNama,
        penyelenggara: officialItem.penyelenggara,
        updatedAt: new Date().toISOString(),
      });
      updatedCount++;
    }
  });

  const merged = Array.from(currentMap.values()).sort((a, b) => (b.tahun || 0) - (a.tahun || 0));
  await setCollection(KEYS.KEGIATAN, merged);

  return {
    success: true,
    total: merged.length,
    added: addedCount,
    updated: updatedCount,
    message: `Sinkronisasi selesai: ${addedCount} kegiatan baru ditambahkan, ${updatedCount} informasi diperbarui dari DIRPP, DITMAWALUMNI, dan DITPLM USU.`,
  };
}
