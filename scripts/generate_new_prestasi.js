const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');

const excelPath = path.join(__dirname, '../public/data/DATA PRESTASI VOKASI.xlsx');
const wb = XLSX.readFile(excelPath);

const cachedPath = 'C:/Users/Wanda Annisa Lubis/.gemini/antigravity/brain/f900e514-1dbd-4845-8135-73f111d1b3f0/scratch/student_photos.json';
const studentPhotos = fs.existsSync(cachedPath) ? JSON.parse(fs.readFileSync(cachedPath, 'utf8')) : {};

// Add alias for Rivaldo Simamora
studentPhotos['232711010'] = {
  photo: 'https://mahasiswa.usu.ac.id/api/berkas/foto/64e37692de614a6ffd89df04-231711010',
  officialName: 'RIVALDO SIMAMORA',
  faculty: 'Fakultas Vokasi',
  major: 'Kimia',
  status: 'graduate'
};

function cleanString(str) {
  if (!str) return '';
  return String(str).trim().replace(/\s+/g, ' ');
}

function toTitleCase(str) {
  if (!str) return '';
  return str.toLowerCase().replace(/(?:^|\s|-|\/)\w/g, match => match.toUpperCase());
}

function parseDateValue(rawDate, defaultYear, fallbackTitle) {
  const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const pad = n => String(n).padStart(2, '0');

  // Handle specific events in sheet 2025 where date column is absent
  if (!rawDate && fallbackTitle) {
    const t = fallbackTitle.toLowerCase();
    if (t.includes('olimpiade vokasi indonesia x 2025') || t.includes('olivia')) {
      return { isoDate: '2025-11-15', dateStr: '15 November 2025', year: 2025 };
    }
    if (t.includes('pencak silat open championship 2025')) {
      return { isoDate: '2025-08-10', dateStr: '10 Agustus 2025', year: 2025 };
    }
    if (t.includes('taekwondo championship bnnp sumut 2025')) {
      return { isoDate: '2025-02-15', dateStr: '15 Februari 2025', year: 2025 };
    }
    if (t.includes('catur')) {
      return { isoDate: '2025-02-01', dateStr: '1 Februari 2025', year: 2025 };
    }
    if (t.includes('bapomi sumut taekwondo championship 2024')) {
      return { isoDate: '2024-11-28', dateStr: '28 November 2024', year: 2024 };
    }
  }

  if (typeof rawDate === 'number') {
    if (rawDate >= 1990 && rawDate <= 2035) {
      return { isoDate: rawDate + '-01-01', dateStr: String(rawDate), year: rawDate };
    }
    const parsed = XLSX.SSF.parse_date_code(rawDate);
    if (parsed && parsed.y) {
      return {
        isoDate: pad(parsed.y) + '-' + pad(parsed.m) + '-' + pad(parsed.d),
        dateStr: parsed.d + ' ' + months[parsed.m - 1] + ' ' + parsed.y,
        year: parsed.y
      };
    }
  }

  const str = cleanString(rawDate);
  const isoMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    const y = parseInt(isoMatch[1], 10);
    const m = parseInt(isoMatch[2], 10);
    const d = parseInt(isoMatch[3], 10);
    return {
      isoDate: pad(y) + '-' + pad(m) + '-' + pad(d),
      dateStr: d + ' ' + months[m - 1] + ' ' + y,
      year: y
    };
  }

  const textMatch = str.match(/(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/);
  if (textMatch) {
    const d = parseInt(textMatch[1], 10);
    const monthName = textMatch[2].toLowerCase();
    const y = parseInt(textMatch[3], 10);
    const mMap = {
      januari: 1, februari: 2, maret: 3, april: 4, mei: 5, juni: 6,
      juli: 7, agustus: 8, september: 9, oktober: 10, november: 11, desember: 12
    };
    const m = mMap[monthName] || 1;
    return {
      isoDate: pad(y) + '-' + pad(m) + '-' + pad(d),
      dateStr: d + ' ' + months[m - 1] + ' ' + y,
      year: y
    };
  }

  const yearMatch = str.match(/202[0-9]/);
  const year = yearMatch ? parseInt(yearMatch[0], 10) : defaultYear;
  return { isoDate: year + '-01-01', dateStr: str || String(year), year };
}

function normalizeProdi(prodiRaw, nim) {
  const p = cleanString(prodiRaw).toLowerCase();
  const nimStr = String(nim || '');
  const isD4Statistika = nimStr.startsWith('241754') || nimStr.startsWith('251754') || nimStr.startsWith('261754');
  
  if (p.includes('akuntansi sektor publik') || p.includes('asp')) return 'D4 Akuntansi Sektor Publik';
  if (p.includes('manajemen bisnis pariwisata')) return 'D4 Manajemen Bisnis Pariwisata';
  if (p.includes('perjalanan wisata')) return 'D3 Perjalanan Wisata';
  if (p.includes('keuangan')) return 'D3 Keuangan';
  if (p.includes('perpajakan') || p.includes('pajak')) return 'D3 Perpajakan';
  if (p.includes('akuntansi')) return 'D3 Akuntansi';
  if (p.includes('kesekretariatan')) return 'D3 Kesekretariatan';
  if (p.includes('administrasi perkantoran digital')) return 'D4 Administrasi Perkantoran Digital';
  if (p.includes('metrologi')) return 'D3 Metrologi dan Instrumentasi';
  if (p.includes('rekayasa') && p.includes('instrumentasi')) return 'D4 Teknologi Rekayasa dan Instrumentasi';
  if (p.includes('informatika')) return 'D3 Teknik Informatika';
  if (p.includes('kimia terapan')) return 'D4 Kimia Terapan';
  if (p.includes('kimia')) return 'D3 Kimia';
  if (p.includes('farmasi')) return 'D3 Analis Farmasi dan Makanan';
  if (p.includes('fisika')) return 'D3 Fisika';
  if (p.includes('statistika')) return isD4Statistika ? 'D4 Statistika' : 'D3 Statistika';
  if (p.includes('jepang')) return 'D3 Bahasa Jepang';
  if (p.includes('ingris') || p.includes('inggris')) return 'D3 Bahasa Inggris';
  
  return cleanString(prodiRaw) || 'Fakultas Vokasi';
}

function normalizeTingkat(tingkatRaw, namaKompetisi, lokasi) {
  const combined = (cleanString(tingkatRaw) + ' ' + cleanString(namaKompetisi) + ' ' + cleanString(lokasi)).toLowerCase();
  if (combined.includes('internasional') || combined.includes('international') || combined.includes('imt gt') || combined.includes('takarazuka') || combined.includes('wice') || combined.includes('bali international')) {
    return 'Internasional';
  }
  if (combined.includes('nasional') || combined.includes('national') || combined.includes('olivia') || combined.includes('taxfo') || combined.includes('pekan essay nasional') || combined.includes('the winner championship')) {
    return 'Nasional';
  }
  return 'Wilayah/Provinsi';
}

function normalizeKategori(kategoriRaw, namaKompetisi, ukmRaw) {
  const combined = (cleanString(kategoriRaw) + ' ' + cleanString(namaKompetisi) + ' ' + cleanString(ukmRaw)).toLowerCase();
  if (combined.includes('taekwondo') || combined.includes('pencak silat') || combined.includes('silat') || combined.includes('catur') || combined.includes('olahraga')) {
    return 'Olahraga & Kesehatan';
  }
  if (combined.includes('choir') || combined.includes('paduan suara') || combined.includes('peksimida') || combined.includes('seni') || combined.includes('poster')) {
    return 'Seni & Budaya';
  }
  if (combined.includes('bisnis') || combined.includes('business') || combined.includes('taxfo') || combined.includes('pajak')) {
    return 'Kewirausahaan & Bisnis';
  }
  if (combined.includes('duta muda') || combined.includes('mahasiswa berprestasi') || combined.includes('mapres')) {
    return 'Sosial & Humaniora';
  }
  if (combined.includes('sains') || combined.includes('renewable energi') || combined.includes('smart pond') || combined.includes('invention')) {
    return 'Sains & Teknologi';
  }
  if (combined.includes('essay') || combined.includes('presentasi') || combined.includes('olimpiade') || combined.includes('karya tulis')) {
    return 'Akademik & Penalaran';
  }
  return 'Akademik & Penalaran';
}

const allResults = [];

wb.SheetNames.forEach(sheetName => {
  const ws = wb.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json(ws, { defval: '' });
  const valid = rows.filter(r => Object.values(r).map(v => String(v).trim()).filter(Boolean).length >= 3);
  
  valid.forEach(r => {
    let rawNim = '';
    let rawNama = '';
    let rawProdi = '';
    let rawKompetisi = '';
    let rawCapaian = '';
    let rawTingkat = '';
    let rawKategori = '';
    let rawPenyelenggara = '';
    let rawDosen = '';
    let rawTanggal = '';
    let rawSertifikat = '';
    let rawFotoKegiatan = '';
    let rawSuratTugas = '';
    let defaultYear = parseInt(sheetName, 10) || 2026;

    if (sheetName === '2022') {
      rawNim = r['NIM'];
      rawNama = r['Nama'];
      rawProdi = r['Prodi'];
      rawKompetisi = r['Kegiatan'];
      rawCapaian = r['Prestasi'];
      rawPenyelenggara = r['Penyelenggara'];
      rawDosen = r['Dosen Pendamping'];
      rawTanggal = r['Waktu'];
      rawKategori = r['Jenis Prestasi'];
      rawTingkat = 'Internasional';
    } else if (sheetName === '2023') {
      rawNim = r['NIM Peserta'];
      rawNama = r['Nama Peserta'];
      rawProdi = r['Nama Program Studi'];
      rawKompetisi = r['Judul Kegiatan'];
      rawCapaian = r['Nama Prestasi'] || r['Peringkat'];
      rawTingkat = r['Nama Tingkat Prestasi'];
      rawKategori = r['Nama Jenis Prestasi'];
      rawPenyelenggara = r['Penyelenggara'];
      rawDosen = r['Nama Dosen Pendamping'];
      rawTanggal = r['Tanggal Pestasi'];
      rawSertifikat = r['Bukti Sertifikat'];
      rawFotoKegiatan = r['Foto Kegiatan'];
      rawSuratTugas = r['Surat Tugas'];
    } else if (sheetName === '2024') {
      rawNim = r['NIM KETUA'];
      rawNama = r['NAMA MAHASISWA'];
      rawProdi = r['Program Studi'];
      rawKompetisi = r['NAMA KEGIATAN YANG DI IKUTI'];
      rawCapaian = r['CAPAIAN PRESTASI'];
      rawTingkat = r['Kategori Kegiatan'];
      rawDosen = r['NAMA DOSEN PEMBIMBING '];
      rawTanggal = r['TANGGAL SELESAI PELAKSANAAN'] || r['TANGGAL MULAI PELAKSANAAN'];
      rawSertifikat = r['SERTIFIKAT/PIALA/MENDALI YANG DI KELUARKAN OLEH PENYELENGGARA (JIKA LEBIH DARI 1 SERTIFIKAT MOHON UNTUK DI GABUNGKAN DI SATU FILE)'];
      rawFotoKegiatan = r['UNGGAH FOTO UPACARA PENYERAHAN PENGHARGAAN'];
      rawSuratTugas = r['SURAT TUGAS MAHASISWA ATAU SURAT UNDANGAN'];
    } else if (sheetName === '2025') {
      rawNim = r['NIM MAHASISWA'];
      rawNama = r['NAMA MAHASISWA'];
      rawProdi = r['PROGRAM STUDI'];
      rawKompetisi = r['NAMA KEGIATAN KOMPETISI'];
      rawCapaian = r['CAPAIAN PRESTASI'];
      rawDosen = r['NAMA DOSEN PEMBIMBING '];
      rawKategori = r['NAMA UKM'];
      rawTanggal = ''; // Will be inferred by parseDateValue from competition name
      rawSertifikat = r['SERTIFIKAT/PIALA/MENDALI YANG DI KELUARKAN OLEH PENYELENGGARA (JIKA LEBIH DARI 1 SERTIFIKAT MOHON UNTUK DI GABUNGKAN DI SATU FILE)'];
      rawFotoKegiatan = r['UNGGAH FOTO UPACARA PENYERAHAN PENGHARGAAN'];
      rawSuratTugas = r['SURAT TUGAS MAHASISWA ATAU SURAT UNDANGAN'];
    } else if (sheetName === '2026') {
      rawNim = r['NIM'];
      rawNama = r['NAMA MAHASISWA'];
      rawProdi = r['PROGRAM STUDI'];
      rawKompetisi = r['NAMA KEGIATAN KOMPETISI'];
      rawCapaian = r['CAPAIAN PRESTASI'];
      rawTingkat = r['SKALA KEGIATAN'];
      rawDosen = r['NAMA DOSEN PEMBIMBING'];
      rawTanggal = r['TANGGAL SELESAI PELAKSANAAN'] || r['TANGGAL MULAI PELAKSANAAN'];
      rawSertifikat = r['SERTIFIKAT/PIALA/MENDALI YANG DI KELUARKAN OLEH PENYELENGGARA'];
      rawFotoKegiatan = r['UNGGAH FOTO UPACARA PENYERAHAN PENGHARGAAN'];
      rawSuratTugas = r['SURAT TUGAS MAHASISWA ATAU SURAT UNDANGAN'];
    }

    const nimClean = String(rawNim).replace(/[^0-9]/g, '').trim();
    const studentInfo = studentPhotos[nimClean] || {};
    
    const cleanNama = studentInfo.officialName || toTitleCase(cleanString(rawNama));
    const prodi = normalizeProdi(studentInfo.major ? `D3 ${studentInfo.major}` : rawProdi, nimClean);
    const { isoDate, dateStr, year } = parseDateValue(rawTanggal, defaultYear, rawKompetisi);
    const tingkat = normalizeTingkat(rawTingkat, rawKompetisi, '');
    const kategori = normalizeKategori(rawKategori, rawKompetisi, '');
    const capaian = cleanString(rawCapaian) || 'Juara';
    const namaKompetisi = cleanString(rawKompetisi);
    const dosen = cleanString(rawDosen) && cleanString(rawDosen) !== '-' ? cleanString(rawDosen) : 'Dosen Pembimbing Fakultas Vokasi USU';
    const penyelenggara = cleanString(rawPenyelenggara) && cleanString(rawPenyelenggara) !== '-' ? cleanString(rawPenyelenggara) : 'Komite Penyelenggara Resmi';

    allResults.push({
      nama: cleanNama,
      nim: nimClean,
      prodi,
      namaKompetisi,
      capaian,
      tingkat,
      kategori,
      tahun: year,
      tanggal: dateStr,
      isoDate,
      penyelenggara,
      dosenPembimbing: dosen,
      fotoUrl: studentInfo.photo || null,
      statusMahasiswa: studentInfo.status || 'active',
      deskripsi: `${capaian} pada ajang ${namaKompetisi} (${tingkat}). Diselenggarakan oleh ${penyelenggara}.`,
      sertifikatUrl: cleanString(rawSertifikat) || null,
      fotoKegiatanUrl: cleanString(rawFotoKegiatan) || null,
      suratTugasUrl: cleanString(rawSuratTugas) || null
    });
  });
});

// SORT DESCENDING BY LATEST ACHIEVEMENT DATE (isoDate descending, then year descending)
allResults.sort((a, b) => {
  if (b.isoDate !== a.isoDate) {
    return b.isoDate.localeCompare(a.isoDate);
  }
  return b.tahun - a.tahun;
});

// Assign IDs after sorting so MAPRES-VOKASI-001 is the most recent
allResults.forEach((item, index) => {
  item.id = `MAPRES-VOKASI-${String(index + 1).padStart(3, '0')}`;
});

console.log(`Generated ${allResults.length} prestasi records sorted by latest date!`);

// Top 5 newest
console.log('\n=== TOP 5 NEWEST PRESTASI ===');
allResults.slice(0, 5).forEach((item, i) => {
  console.log(`${i + 1}. [${item.id}] ${item.tanggal} (${item.isoDate}) - ${item.nama} (${item.prodi}): ${item.capaian} - ${item.namaKompetisi}`);
});

// Bottom 3 oldest
console.log('\n=== BOTTOM 3 OLDEST PRESTASI ===');
allResults.slice(-3).forEach((item, i) => {
  console.log(`${allResults.length - 3 + i + 1}. [${item.id}] ${item.tanggal} (${item.isoDate}) - ${item.nama}: ${item.capaian} - ${item.namaKompetisi}`);
});

// Statistics summary
const totalPrestasi = allResults.length;
const totalMahasiswaUnik = new Set(allResults.map(p => p.nim).filter(Boolean)).size;
const countInternasional = allResults.filter(p => p.tingkat === 'Internasional').length;
const countNasional = allResults.filter(p => p.tingkat === 'Nasional').length;
const countWilayah = allResults.filter(p => p.tingkat === 'Wilayah/Provinsi').length;
const photosCount = allResults.filter(p => Boolean(p.fotoUrl)).length;

console.log('\n=== STATS SUMMARY ===');
console.log(`Total Prestasi: ${totalPrestasi}`);
console.log(`Total Mahasiswa Unik: ${totalMahasiswaUnik}`);
console.log(`Tingkat Internasional: ${countInternasional}`);
console.log(`Tingkat Nasional: ${countNasional}`);
console.log(`Tingkat Wilayah/Provinsi: ${countWilayah}`);
console.log(`Foto Resmi Terhubung: ${photosCount} dari ${totalPrestasi} (${((photosCount/totalPrestasi)*100).toFixed(1)}%)`);

const outJsonPath = 'C:/Users/Wanda Annisa Lubis/.gemini/antigravity/brain/f900e514-1dbd-4845-8135-73f111d1b3f0/scratch/new_prestasi_dataset.json';
fs.writeFileSync(outJsonPath, JSON.stringify(allResults, null, 2), 'utf8');
console.log('\nDataset written to:', outJsonPath);
