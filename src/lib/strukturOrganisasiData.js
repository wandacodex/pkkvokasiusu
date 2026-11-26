/**
 * Data Struktur Organisasi Resmi
 * Bidang Pendidikan, Kemahasiswaan, dan Kealumnian (PKK)
 * Fakultas Vokasi Universitas Sumatera Utara
 */

function fotoStruktur(namaFile) {
  return `/data/FOTO%20STRUKTUR%20ORGANISASI/${encodeURIComponent(namaFile)}`;
}

export const PIMPINAN_BIDANG = [
  {
    id: 'pimpinan-wd1',
    nama: 'Dr. Solahuddin Nasution, S.E.,M.SP',
    jabatan: 'Wakil Dekan Bidang Pendidikan, Kemahasiswaan, dan Kealumnian',
    peran: 'Wakil Dekan I',
    kategori: 'Pimpinan Fakultas',
    tingkat: 1,
    fotoUrl: fotoStruktur('Dr. Solahuddin Nasution, S.E.,M.SP.webp'),
    deskripsi: 'Memimpin koordinasi dan pelaksanaan kebijakan tridharma perguruan tinggi di bidang pendidikan, pembinaan kemahasiswaan, prestasi, serta kealumnian Fakultas Vokasi USU.'
  },
  {
    id: 'pimpinan-manajer',
    nama: 'Ummi Salamah Nasution',
    jabatan: 'Manajer Bidang Pendidikan, Kemahasiswaan, dan Kealumnian',
    peran: 'Manajer Bidang',
    kategori: 'Manajemen Bidang',
    tingkat: 2,
    fotoUrl: fotoStruktur('Ummi Salamah Nasution.webp'),
    deskripsi: 'Mengelola operasional harian layanan administrasi akademik, beasiswa, organisasi kemahasiswaan, pelaporan prestasi, dan program penguatan karir alumni.'
  }
];

export const STAF_BIDANG = [
  {
    id: 'staf-bidang-01',
    nama: 'Wanda Annisa Lubis, SE',
    jabatan: 'Staf Bidang Pendidikan, Kemahasiswaan, dan Kealumnian',
    unit: 'Fakultas Vokasi USU',
    fotoUrl: fotoStruktur('Wanda Annisa Lubis S.E.webp')
  },
  {
    id: 'staf-bidang-02',
    nama: 'Kiki Riski Ramadhani, S.E',
    jabatan: 'Staf Bidang Pendidikan, Kemahasiswaan, dan Kealumnian',
    unit: 'Fakultas Vokasi USU',
    fotoUrl: fotoStruktur('Kiki Riski Ramadhani, S.E.webp')
  },
  {
    id: 'staf-bidang-03',
    nama: 'Elida Rambe S.Pd',
    jabatan: 'Staf Bidang Pendidikan, Kemahasiswaan, dan Kealumnian',
    unit: 'Fakultas Vokasi USU',
    fotoUrl: fotoStruktur('Elida Rambe S.Pd.webp')
  },
  {
    id: 'staf-bidang-04',
    nama: 'Hari Murti',
    jabatan: 'Staf Bidang Pendidikan, Kemahasiswaan, dan Kealumnian',
    unit: 'Fakultas Vokasi USU',
    fotoUrl: fotoStruktur('Hari Murti.webp')
  },
  {
    id: 'staf-bidang-05',
    nama: 'Rizki Ananda Siregar Amd.Par',
    jabatan: 'Staf Bidang Pendidikan, Kemahasiswaan, dan Kealumnian',
    unit: 'Fakultas Vokasi USU',
    fotoUrl: fotoStruktur('Rizki Ananda Siregar Amd.Par.webp')
  },
  {
    id: 'staf-bidang-06',
    nama: 'Rizky Ihsan Nasution S.E',
    jabatan: 'Staf Bidang Pendidikan, Kemahasiswaan, dan Kealumnian',
    unit: 'Fakultas Vokasi USU',
    fotoUrl: fotoStruktur('Rizky Ihsan Nasution S.E.webp')
  },
  {
    id: 'staf-bidang-07',
    nama: 'Atifah Junita S.E',
    jabatan: 'Staf Bidang Pendidikan, Kemahasiswaan, dan Kealumnian',
    unit: 'Fakultas Vokasi USU',
    fotoUrl: fotoStruktur('Atifah Junita S.E.webp')
  },
  {
    id: 'staf-bidang-08',
    nama: 'Pesta Natalisda Simanjuntak S.H',
    jabatan: 'Staf Bidang Pendidikan, Kemahasiswaan, dan Kealumnian',
    unit: 'Fakultas Vokasi USU',
    fotoUrl: fotoStruktur('Pesta Natalisda Simanjuntak S.H.webp')
  }
];

export const STAF_PROGRAM_STUDI = [
  {
    id: 'staf-prodi-01',
    nama: 'Budi Muliadi',
    prodi: 'D4 Statistika',
    jenjang: 'D4',
    fakultas: 'Fakultas Vokasi',
    jabatan: 'Staf Program Studi D4 Statistika',
    fotoUrl: fotoStruktur('Budi Muliadi.webp')
  },
  {
    id: 'staf-prodi-02',
    nama: 'Karin Dira Amira S.Psi',
    prodi: 'D3 Perpustakaan',
    jenjang: 'D3',
    fakultas: 'Fakultas Vokasi',
    jabatan: 'Staf Program Studi D3 Perpustakaan',
    fotoUrl: fotoStruktur('Karin Dira Amira S.Psi.webp')
  },
  {
    id: 'staf-prodi-03',
    nama: 'Dewi Permatasari S.E',
    prodi: 'D3 Teknik Informatika',
    jenjang: 'D3',
    fakultas: 'Fakultas Vokasi',
    jabatan: 'Staf Program Studi D3 Teknik Informatika',
    fotoUrl: fotoStruktur('Dewi Permatasari S.E.webp')
  },
  {
    id: 'staf-prodi-04',
    nama: 'Nurul Juliani S.Si',
    prodi: 'D4 Akuntansi Sektor Publik',
    jenjang: 'D4',
    fakultas: 'Fakultas Vokasi',
    jabatan: 'Staf Program Studi D4 Akuntansi Sektor Publik',
    fotoUrl: fotoStruktur('Nurul Juliani S.Si.webp')
  },
  {
    id: 'staf-prodi-05',
    nama: 'Anggi Damira S.Kom',
    prodi: 'D4 Perbankan dan Keuangan',
    jenjang: 'D4',
    fakultas: 'Fakultas Vokasi',
    jabatan: 'Staf Program Studi D4 Perbankan dan Keuangan',
    fotoUrl: fotoStruktur('Anggi Damira S.Kom.webp')
  },
  {
    id: 'staf-prodi-06',
    nama: 'Ade Irma Suryani Rangkuti A.Md.',
    prodi: 'D3 Bahasa Inggris',
    jenjang: 'D3',
    fakultas: 'Fakultas Vokasi',
    jabatan: 'Staf Program Studi D3 Bahasa Inggris',
    fotoUrl: fotoStruktur('Ade Irma Suryani Rangkuti A.Md.webp')
  },
  {
    id: 'staf-prodi-07',
    nama: 'Kartika Putri',
    prodi: 'D4 Manajemen Bisnis Pariwisata',
    jenjang: 'D4',
    fakultas: 'Fakultas Vokasi',
    jabatan: 'Staf Program Studi D4 Manajemen Bisnis Pariwisata',
    fotoUrl: fotoStruktur('Kartika Putri Sanjoko A.Md.webp')
  },
  {
    id: 'staf-prodi-08',
    nama: 'Annisa Amanda Putri Amd.T',
    prodi: 'D4 Teknologi Rekayasa Instrumentasi',
    jenjang: 'D4',
    fakultas: 'Fakultas Vokasi',
    jabatan: 'Staf Program Studi D4 Teknologi Rekayasa Instrumentasi',
    fotoUrl: fotoStruktur('Annisa Amanda Putri Amd.T.webp')
  },
  {
    id: 'staf-prodi-09',
    nama: 'apt. Firdha Sekar Rahayu S.Farm',
    prodi: 'D3 Analis Farmasi dan Makanan',
    jenjang: 'D3',
    fakultas: 'Fakultas Vokasi',
    jabatan: 'Staf Program Studi D3 Analis Farmasi dan Makanan',
    fotoUrl: fotoStruktur('apt. Firdha Sekar Rahayu S.Farm.webp')
  },
  {
    id: 'staf-prodi-10',
    nama: 'Firman Logos Tarigan A.Md',
    prodi: 'D3 Perpajakan',
    jenjang: 'D3',
    fakultas: 'Fakultas Vokasi',
    jabatan: 'Staf Program Studi D3 Perpajakan',
    fotoUrl: fotoStruktur('Firman Logos Tarigan A.Md.webp')
  },
  {
    id: 'staf-prodi-11',
    nama: 'Diah Arief Lestari S.E',
    prodi: 'D4 Administrasi Perkantoran Digital',
    jenjang: 'D4',
    fakultas: 'Fakultas Vokasi',
    jabatan: 'Staf Program Studi D4 Administrasi Perkantoran Digital',
    fotoUrl: fotoStruktur('Diah Arief Lestari S.E.webp')
  },
  {
    id: 'staf-prodi-12',
    nama: 'Johaidin Saragih S.Si',
    prodi: 'D4 Kimia Terapan',
    jenjang: 'D4',
    fakultas: 'Fakultas Vokasi',
    jabatan: 'Staf Program Studi D4 Kimia Terapan',
    fotoUrl: fotoStruktur('Johaidin.webp')
  },
  {
    id: 'staf-prodi-13',
    nama: 'Dian Citra Pratiwi A.Md',
    prodi: 'D3 Metrologi dan Instrumentasi',
    jenjang: 'D3',
    fakultas: 'Fakultas Vokasi',
    jabatan: 'Staf Program Studi D3 Metrologi dan Instrumentasi',
    fotoUrl: fotoStruktur('Dian Citra.webp')
  },
  {
    id: 'staf-prodi-14',
    nama: 'Dwi Damayanti A.Md',
    prodi: 'D3 Bahasa Jepang',
    jenjang: 'D3',
    fakultas: 'Fakultas Vokasi',
    jabatan: 'Staf Program Studi D3 Bahasa Jepang',
    fotoUrl: fotoStruktur('Dwi Damayanti A.Md.webp')
  }
];

export const FOTO_BERSAMA_BIDANG = {
  judul: 'Foto Bersama Bidang Pendidikan, Kemahasiswaan, dan Kealumnian',
  subjudul: 'Fakultas Vokasi Universitas Sumatera Utara',
  keterangan: 'Dokumentasi bersama seluruh jajaran Pimpinan, Manajer, Staf Bidang PKK, serta Staf Program Studi di lingkungan Fakultas Vokasi Universitas Sumatera Utara dalam semangat sinergi melayani civitas akademika dan alumni.',
  fotoUrl: fotoStruktur('FOTO BERSAMA.webp')
};
