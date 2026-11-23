// Data Kalender Akademik Resmi Universitas Sumatera Utara (USU)
// Sumber data resmi: https://www.usu.ac.id/id/pendidikan/kalender-akademik
// API Endpoint resmi: https://konten.usu.ac.id/api/post-usu?lang=id&path=%2Fid%2Fpendidikan%2Fkalender-akademik&site=USU&page_template=academic-calendar

export const OFFICIAL_USU_KALENDER_API = 'https://konten.usu.ac.id/api/post-usu?lang=id&path=%2Fid%2Fpendidikan%2Fkalender-akademik&site=USU&page_template=academic-calendar';
export const OFFICIAL_USU_KALENDER_PAGE = 'https://www.usu.ac.id/id/pendidikan/kalender-akademik';

export const MONTH_NAMES_INDO = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

export const CATEGORY_NAMES_MAP = {
  registrasi: 'Registrasi Akademik',
  perkuliahan: 'Kegiatan Akademik Perkuliahan',
  mbkm: 'PLPS (Praktik Lapangan Persekolahan / MBKM)',
  mkwu: 'Mata Kuliah Wajib Umum',
  'evaluasi-masa-studi': 'Evaluasi Masa Studi',
  'dies-wisuda': 'Dies Natalis dan Wisuda',
  'semester-antara': 'Semester Antara',
  'laporan-pangkalan-data': 'Laporan Pangkalan Data Pendidikan Tinggi',
  libur: 'Hari Libur Nasional & Cuti Bersama'
};

export function formatIndoDate(dateStr) {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const day = parts[2];
  const mIdx = parseInt(parts[1], 10) - 1;
  const year = parts[0];
  return `${day} ${MONTH_NAMES_INDO[mIdx]} ${year}`;
}

export function formatIndoDateRange(startDate, endDate) {
  if (!startDate) return '-';
  if (!endDate || startDate === endDate) return formatIndoDate(startDate);
  const d1 = startDate.split('-');
  const d2 = endDate.split('-');
  if (d1.length === 3 && d2.length === 3) {
    if (d1[0] === d2[0] && d1[1] === d2[1]) {
      return `${d1[2]} - ${d2[2]} ${MONTH_NAMES_INDO[parseInt(d1[1], 10) - 1]} ${d1[0]}`;
    } else if (d1[0] === d2[0]) {
      return `${d1[2]} ${MONTH_NAMES_INDO[parseInt(d1[1], 10) - 1]} - ${d2[2]} ${MONTH_NAMES_INDO[parseInt(d2[1], 10) - 1]} ${d1[0]}`;
    } else {
      return `${formatIndoDate(startDate)} - ${formatIndoDate(endDate)}`;
    }
  }
  return `${startDate} - ${endDate}`;
}

/**
 * Normalisasi objek post dari API konten.usu.ac.id ke format aplikasi
 */
export function normalizeUsuCalendarPost(post) {
  if (!post || !post.content) return null;

  const academicYear = post.content.academic_year;
  const yearKey = Array.isArray(academicYear) && academicYear.length === 2
    ? `${academicYear[0]}/${academicYear[1]}`
    : (post.title?.match(/\d{4}\/\d{4}/)?.[0] || '2026/2027');

  const pdfUrl = post.content.pdf_file || null;
  const isActive = Boolean(post.content.is_active);

  const sectionTypesOdd = post.content.section_types_odd?.data || {};
  const sectionTypesEven = post.content.section_types_even?.data || {};

  const oddStartEnd = [];
  if (sectionTypesOdd.lecturePeriods?.[0]) {
    oddStartEnd.push({
      title: 'Awal Semester Ganjil',
      dateFormatted: formatIndoDate(sectionTypesOdd.lecturePeriods[0]),
      description: 'Awal perkuliahan dan praktikum semester ganjil',
      link: ''
    });
  }
  if (sectionTypesOdd.lecturePeriods?.[1]) {
    oddStartEnd.push({
      title: 'Akhir Semester Ganjil',
      dateFormatted: formatIndoDate(sectionTypesOdd.lecturePeriods[1]),
      description: 'Jika sampai tanggal tersebut status mahasiswa belum lulus maka status mahasiswa menjadi aktif di semester selanjutnya',
      link: ''
    });
  }

  const evenStartEnd = [];
  if (sectionTypesEven.lecturePeriods?.[0]) {
    evenStartEnd.push({
      title: 'Awal Semester Genap',
      dateFormatted: formatIndoDate(sectionTypesEven.lecturePeriods[0]),
      description: 'Awal perkuliahan dan praktikum semester genap',
      link: ''
    });
  }
  if (sectionTypesEven.lecturePeriods?.[1]) {
    evenStartEnd.push({
      title: 'Akhir Semester Genap',
      dateFormatted: formatIndoDate(sectionTypesEven.lecturePeriods[1]),
      description: 'Jika sampai tanggal tersebut status mahasiswa belum lulus maka status mahasiswa menjadi aktif di semester selanjutnya',
      link: ''
    });
  }
  if (sectionTypesEven.shortSemester?.[0]) {
    evenStartEnd.push({
      title: 'Awal Semester Antara',
      dateFormatted: formatIndoDate(sectionTypesEven.shortSemester[0]),
      description: 'Awal perkuliahan semester antara',
      link: ''
    });
  }
  if (sectionTypesEven.shortSemester?.[1]) {
    evenStartEnd.push({
      title: 'Akhir Semester Antara',
      dateFormatted: formatIndoDate(sectionTypesEven.shortSemester[1]),
      description: 'Akhir penilaian dan pelaporan semester antara',
      link: ''
    });
  }

  const rawEvents = post.content.section_events?.data?.events || [];
  const events = rawEvents.map((ev, idx) => {
    const startDate = Array.isArray(ev.date) ? (ev.date[0] || '') : (ev.startDate || '');
    const endDate = Array.isArray(ev.date) ? (ev.date[1] || ev.date[0] || '') : (ev.endDate || startDate);
    const category = ev.category || 'perkuliahan';
    const categoryLabel = CATEGORY_NAMES_MAP[category] || category;

    return {
      id: ev.id ? String(ev.id) : `evt_${yearKey.replace('/', '_')}_${category}_${idx}`,
      title: ev.title || 'Agenda Akademik',
      type: ev.type || 'tidak-libur',
      category,
      categoryLabel,
      startDate,
      endDate,
      date: [startDate, endDate],
      dateFormatted: formatIndoDateRange(startDate, endDate),
      semester: ev.semester || (startDate.includes('-08-') || startDate.includes('-09-') || startDate.includes('-10-') || startDate.includes('-11-') || startDate.includes('-12-') ? 'ganjil' : 'genap'),
      time: ev.time || null,
      description: ev.description || '',
      link: ev.link || null,
      index: ev.index !== undefined ? ev.index : idx
    };
  });

  return {
    id: post.id,
    year: yearKey,
    title: post.title || `Kalender Akademik Universitas ${yearKey}`,
    slug: post.slug || `kalender-akademik-${yearKey.replace('/', '-')}`,
    pdfUrl,
    isActive,
    sectionTypesOdd,
    sectionTypesEven,
    oddStartEnd,
    evenStartEnd,
    events,
    totalEvents: events.length,
    lastSyncedAt: new Date().toISOString(),
    sourceApi: OFFICIAL_USU_KALENDER_API,
    sourceWeb: OFFICIAL_USU_KALENDER_PAGE
  };
}

/**
 * Fetch data kalender akademik langsung dari API resmi USU dengan timeout & error handling
 */
export async function fetchOfficialUsuCalendar(timeoutMs = 7000) {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    const res = await fetch(OFFICIAL_USU_KALENDER_API, {
      signal: controller.signal,
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'PKK-Vokasi-USU/1.0',
      },
      next: { revalidate: 3600 }
    });
    clearTimeout(timer);

    if (!res.ok) {
      throw new Error(`USU API responded with status ${res.status}`);
    }

    const json = await res.json();
    if (!json || !Array.isArray(json.post) || json.post.length === 0) {
      throw new Error('Format respon API USU tidak sesuai (post array kosong)');
    }

    const normalized = json.post
      .map(normalizeUsuCalendarPost)
      .filter(Boolean);

    normalized.sort((a, b) => {
      if (a.isActive && !b.isActive) return -1;
      if (!a.isActive && b.isActive) return 1;
      return (b.year || '').localeCompare(a.year || '');
    });

    return {
      success: true,
      data: normalized,
      count: normalized.length,
      syncedAt: new Date().toISOString(),
      source: OFFICIAL_USU_KALENDER_PAGE
    };
  } catch (error) {
    console.warn('[OFFICIAL_USU_KALENDER_FETCH_FALLBACK]', error.message);
    return {
      success: false,
      error: error.message,
      data: null
    };
  }
}

export const LEGEND_ITEMS = [
  {
    key: 'registrasi',
    label: 'Registrasi Akademik (Heregistrasi & UKT)',
    color: '#059669',
    bgColor: '#ecfdf5',
    borderColor: '#a7f3d0'
  },
  {
    key: 'perkuliahan',
    label: 'Kegiatan Akademik Perkuliahan',
    color: '#33875f',
    bgColor: '#f0fdf4',
    borderColor: '#bbf7d0'
  },
  {
    key: 'uts',
    label: 'Ujian Tengah Semester',
    color: '#d97706',
    bgColor: '#fff7ed',
    borderColor: '#fed7aa'
  },
  {
    key: 'uas',
    label: 'Ujian Akhir Semester',
    color: '#2563eb',
    bgColor: '#eff6ff',
    borderColor: '#bfdbfe'
  },
  {
    key: 'semester-antara',
    label: 'Semester Antara',
    color: '#dc2626',
    bgColor: '#fef2f2',
    borderColor: '#fecaca'
  },
  {
    key: 'wisuda',
    label: 'Wisuda',
    color: '#18181b',
    bgColor: '#ffffff',
    borderColor: '#18181b',
    isCircle: true
  },
  {
    key: 'libur',
    label: 'Hari Libur Nasional & Cuti Bersama',
    color: '#e11d48',
    bgColor: '#fff1f2',
    borderColor: '#fecdd3'
  }
];

// Baseline data cadangan resmi dari API USU (2026/2027 dan 2025/2026)
export const ACADEMIC_CALENDARS = [
  {
    "id": 65782,
    "year": "2026/2027",
    "title": "Kalender Akademik Universitas 2026/2027",
    "slug": "kalender-akademik-universitas-20262027",
    "pdfUrl": "https://konten.usu.ac.id/storage/year/2026-08/satker/0/statis/documents/dvCQ5pNd_sk-kalender-akademik-ta-20262027.pdf",
    "isActive": true,
    "sectionTypesOdd": {
      "registration": [
        "2026-08-01",
        "2026-08-14"
      ],
      "lecturePeriods": [
        "2026-08-18",
        "2027-01-10"
      ],
      "uts": [
        "2026-10-05",
        "2026-10-16"
      ],
      "uas": [
        "2026-12-07",
        "2026-12-18"
      ],
      "shortSemester": [],
      "graduations": [
        [
          "2026-11-27",
          "2026-11-28"
        ],
        [
          "2027-01-29",
          "2027-01-30"
        ]
      ],
      "holidays": []
    },
    "sectionTypesEven": {
      "registration": [
        "2027-01-11",
        "2027-01-22"
      ],
      "lecturePeriods": [
        "2027-01-22",
        "2027-07-23"
      ],
      "uts": [
        "2027-03-22",
        "2027-04-02"
      ],
      "uas": [
        "2027-05-24",
        "2027-06-04"
      ],
      "shortSemester": [
        "2027-06-25",
        "2027-07-30"
      ],
      "graduations": [
        [
          "2027-05-21",
          "2027-05-22"
        ],
        [
          "2027-08-20",
          "2027-08-21"
        ]
      ],
      "holidays": []
    },
    "oddStartEnd": [
      {
        "title": "Awal Semester Ganjil",
        "dateFormatted": "18 Agustus 2026",
        "description": "Awal perkuliahan dan praktikum semester ganjil",
        "link": ""
      },
      {
        "title": "Akhir Semester Ganjil",
        "dateFormatted": "10 Januari 2027",
        "description": "Jika sampai tanggal tersebut status mahasiswa belum lulus maka status mahasiswa menjadi aktif di semester selanjutnya",
        "link": ""
      }
    ],
    "evenStartEnd": [
      {
        "title": "Awal Semester Genap",
        "dateFormatted": "22 Januari 2027",
        "description": "Awal perkuliahan dan praktikum semester genap",
        "link": ""
      },
      {
        "title": "Akhir Semester Genap",
        "dateFormatted": "23 Juli 2027",
        "description": "Jika sampai tanggal tersebut status mahasiswa belum lulus maka status mahasiswa menjadi aktif di semester selanjutnya",
        "link": ""
      },
      {
        "title": "Awal Semester Antara",
        "dateFormatted": "25 Juni 2027",
        "description": "Awal perkuliahan semester antara",
        "link": ""
      },
      {
        "title": "Akhir Semester Antara",
        "dateFormatted": "30 Juli 2027",
        "description": "Akhir penilaian dan pelaporan semester antara",
        "link": ""
      }
    ],
    "events": [
      {
        "id": "evt_2026_2027_registrasi_0",
        "title": "Heregistrasi",
        "type": "tidak-libur",
        "category": "registrasi",
        "categoryLabel": "Registrasi Akademik",
        "startDate": "2026-08-01",
        "endDate": "2026-08-13",
        "date": [
          "2026-08-01",
          "2026-08-13"
        ],
        "dateFormatted": "01 - 13 Agustus 2026",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 0
      },
      {
        "id": "evt_2026_2027_registrasi_1",
        "title": "Pembayaran UKT",
        "type": "tidak-libur",
        "category": "registrasi",
        "categoryLabel": "Registrasi Akademik",
        "startDate": "2026-08-01",
        "endDate": "2026-08-13",
        "date": [
          "2026-08-01",
          "2026-08-13"
        ],
        "dateFormatted": "01 - 13 Agustus 2026",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 1
      },
      {
        "id": "evt_2026_2027_registrasi_2",
        "title": "Pengisian KRS",
        "type": "tidak-libur",
        "category": "registrasi",
        "categoryLabel": "Registrasi Akademik",
        "startDate": "2026-08-02",
        "endDate": "2026-08-14",
        "date": [
          "2026-08-02",
          "2026-08-14"
        ],
        "dateFormatted": "02 - 14 Agustus 2026",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 2
      },
      {
        "id": "evt_2026_2027_registrasi_3",
        "title": "Perbaikan KRS",
        "type": "tidak-libur",
        "category": "registrasi",
        "categoryLabel": "Registrasi Akademik",
        "startDate": "2026-08-24",
        "endDate": "2026-08-28",
        "date": [
          "2026-08-24",
          "2026-08-28"
        ],
        "dateFormatted": "24 - 28 Agustus 2026",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 3
      },
      {
        "id": "evt_2026_2027_registrasi_4",
        "title": "Batas Akhir Pengajuan Aktif Kuliah Kembali (AKK)",
        "type": "tidak-libur",
        "category": "registrasi",
        "categoryLabel": "Registrasi Akademik",
        "startDate": "2026-07-31",
        "endDate": "2026-07-31",
        "date": [
          "2026-07-31",
          "2026-07-31"
        ],
        "dateFormatted": "31 Juli 2026",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 4
      },
      {
        "id": "evt_2026_2027_registrasi_5",
        "title": "Batas Akhir Pengajuan Penundaan Kegiatan Akademik (PKA)",
        "type": "tidak-libur",
        "category": "registrasi",
        "categoryLabel": "Registrasi Akademik",
        "startDate": "2026-08-13",
        "endDate": "2026-08-13",
        "date": [
          "2026-08-13",
          "2026-08-13"
        ],
        "dateFormatted": "13 Agustus 2026",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 5
      },
      {
        "id": "evt_2026_2027_perkuliahan_6",
        "title": "Perkuliahan dan Praktikum",
        "type": "tidak-libur",
        "category": "perkuliahan",
        "categoryLabel": "Kegiatan Akademik Perkuliahan",
        "startDate": "2026-08-18",
        "endDate": "2026-10-02",
        "date": [
          "2026-08-18",
          "2026-10-02"
        ],
        "dateFormatted": "18 Agustus - 02 Oktober 2026",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 6
      },
      {
        "id": "evt_2026_2027_perkuliahan_7",
        "title": "Ujian Tengah Semester",
        "type": "tidak-libur",
        "category": "perkuliahan",
        "categoryLabel": "Kegiatan Akademik Perkuliahan",
        "startDate": "2026-10-05",
        "endDate": "2026-10-16",
        "date": [
          "2026-10-05",
          "2026-10-16"
        ],
        "dateFormatted": "05 - 16 Oktober 2026",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 7
      },
      {
        "id": "evt_2026_2027_perkuliahan_8",
        "title": "Perkuliahan dan Praktikum",
        "type": "tidak-libur",
        "category": "perkuliahan",
        "categoryLabel": "Kegiatan Akademik Perkuliahan",
        "startDate": "2026-10-19",
        "endDate": "2026-12-04",
        "date": [
          "2026-10-19",
          "2026-12-04"
        ],
        "dateFormatted": "19 Oktober - 04 Desember 2026",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 8
      },
      {
        "id": "evt_2026_2027_perkuliahan_9",
        "title": "Ujian Akhir Semester",
        "type": "tidak-libur",
        "category": "perkuliahan",
        "categoryLabel": "Kegiatan Akademik Perkuliahan",
        "startDate": "2026-12-07",
        "endDate": "2026-12-18",
        "date": [
          "2026-12-07",
          "2026-12-18"
        ],
        "dateFormatted": "07 - 18 Desember 2026",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 9
      },
      {
        "id": "evt_2026_2027_perkuliahan_10",
        "title": "Penilaian Ujian Akhir Semester",
        "type": "tidak-libur",
        "category": "perkuliahan",
        "categoryLabel": "Kegiatan Akademik Perkuliahan",
        "startDate": "2026-12-08",
        "endDate": "2026-12-23",
        "date": [
          "2026-12-08",
          "2026-12-23"
        ],
        "dateFormatted": "08 - 23 Desember 2026",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 10
      },
      {
        "id": "evt_2026_2027_perkuliahan_11",
        "title": "Masa Sanggah Nilai Ujian Akhir Semester",
        "type": "tidak-libur",
        "category": "perkuliahan",
        "categoryLabel": "Kegiatan Akademik Perkuliahan",
        "startDate": "2026-12-27",
        "endDate": "2026-12-30",
        "date": [
          "2026-12-27",
          "2026-12-30"
        ],
        "dateFormatted": "27 - 30 Desember 2026",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 11
      },
      {
        "id": "evt_2026_2027_perkuliahan_12",
        "title": "Masa Akhir Studi",
        "type": "tidak-libur",
        "category": "perkuliahan",
        "categoryLabel": "Kegiatan Akademik Perkuliahan",
        "startDate": "2027-01-10",
        "endDate": "2027-01-10",
        "date": [
          "2027-01-10",
          "2027-01-10"
        ],
        "dateFormatted": "10 Januari 2027",
        "semester": "ganjil",
        "time": null,
        "description": "Tanggal Terakhir Pelaksanaan Ujian Akhir Studi",
        "link": null,
        "index": 12
      },
      {
        "id": "evt_2026_2027_perkuliahan_13",
        "title": "Pengisian Data SIA",
        "type": "tidak-libur",
        "category": "perkuliahan",
        "categoryLabel": "Kegiatan Akademik Perkuliahan",
        "startDate": "2027-01-01",
        "endDate": "2027-01-31",
        "date": [
          "2027-01-01",
          "2027-01-31"
        ],
        "dateFormatted": "01 - 31 Januari 2027",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 13
      },
      {
        "id": "evt_2026_2027_perkuliahan_14",
        "title": "Pelaporan Biodata dan Histori Mahasiswa; Mata Kuliah dan Kurikulum; dan Kelas Perkuliahan (Check Point 1)",
        "type": "tidak-libur",
        "category": "perkuliahan",
        "categoryLabel": "Kegiatan Akademik Perkuliahan",
        "startDate": "2026-10-01",
        "endDate": "2026-10-31",
        "date": [
          "2026-10-01",
          "2026-10-31"
        ],
        "dateFormatted": "01 - 31 Oktober 2026",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 14
      },
      {
        "id": "evt_2026_2027_perkuliahan_15",
        "title": "Pelaporan Nilai dan Kelulusan (Check Point 2)",
        "type": "tidak-libur",
        "category": "perkuliahan",
        "categoryLabel": "Kegiatan Akademik Perkuliahan",
        "startDate": "2027-03-01",
        "endDate": "2027-03-31",
        "date": [
          "2027-03-01",
          "2027-03-31"
        ],
        "dateFormatted": "01 - 31 Maret 2027",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 15
      },
      {
        "id": "evt_2026_2027_mbkm_16",
        "title": "Gathering dengan Mitra dan Sosialisasi ke Program Studi Pelaksanaan PLPS Mitra",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2026-07-01",
        "endDate": "2026-07-17",
        "date": [
          "2026-07-01",
          "2026-07-17"
        ],
        "dateFormatted": "01 - 17 Juli 2026",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 16
      },
      {
        "id": "evt_2026_2027_mbkm_17",
        "title": "Pendaftaran Mahasiswa Mitra USU dan Mitra Program Studi/Fakultas",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2026-07-20",
        "endDate": "2026-07-24",
        "date": [
          "2026-07-20",
          "2026-07-24"
        ],
        "dateFormatted": "20 - 24 Juli 2026",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 17
      },
      {
        "id": "evt_2026_2027_mbkm_18",
        "title": "Penyusunan Kuota Peserta Magang",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2026-07-27",
        "endDate": "2026-07-31",
        "date": [
          "2026-07-27",
          "2026-07-31"
        ],
        "dateFormatted": "27 - 31 Juli 2026",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 18
      },
      {
        "id": "evt_2026_2027_mbkm_19",
        "title": "Pengumuman Lokasi Magang Mitra USU",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2026-08-03",
        "endDate": "2026-08-04",
        "date": [
          "2026-08-03",
          "2026-08-04"
        ],
        "dateFormatted": "03 - 04 Agustus 2026",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 19
      },
      {
        "id": "evt_2026_2027_mbkm_20",
        "title": "Penentuan Dosen Pendamping Lapangan dan Rekognisi",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2026-08-05",
        "endDate": "2026-08-06",
        "date": [
          "2026-08-05",
          "2026-08-06"
        ],
        "dateFormatted": "05 - 06 Agustus 2026",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 20
      },
      {
        "id": "evt_2026_2027_mbkm_21",
        "title": "Penetapan SK Mahasiswa dan DPL",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2026-08-07",
        "endDate": "2026-08-07",
        "date": [
          "2026-08-07",
          "2026-08-07"
        ],
        "dateFormatted": "07 Agustus 2026",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 21
      },
      {
        "id": "evt_2026_2027_mbkm_22",
        "title": "Pengisian KRS MBKM",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2026-08-10",
        "endDate": "2026-08-14",
        "date": [
          "2026-08-10",
          "2026-08-14"
        ],
        "dateFormatted": "10 - 14 Agustus 2026",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 22
      },
      {
        "id": "evt_2026_2027_mbkm_23",
        "title": "Pengarahan kepada Mahasiswa Peserta PLPS",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2026-08-18",
        "endDate": "2026-08-18",
        "date": [
          "2026-08-18",
          "2026-08-18"
        ],
        "dateFormatted": "18 Agustus 2026",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 23
      },
      {
        "id": "evt_2026_2027_mbkm_24",
        "title": "Pelaksanaan Kegiatan PLPS",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2026-08-18",
        "endDate": "2026-12-04",
        "date": [
          "2026-08-18",
          "2026-12-04"
        ],
        "dateFormatted": "18 Agustus - 04 Desember 2026",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 24
      },
      {
        "id": "evt_2026_2027_mbkm_25",
        "title": "Monitoring",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2026-10-19",
        "endDate": "2026-10-23",
        "date": [
          "2026-10-19",
          "2026-10-23"
        ],
        "dateFormatted": "19 - 23 Oktober 2026",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 25
      },
      {
        "id": "evt_2026_2027_mbkm_26",
        "title": "Penilaian Mahasiswa oleh Mitra",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2026-12-01",
        "endDate": "2026-12-11",
        "date": [
          "2026-12-01",
          "2026-12-11"
        ],
        "dateFormatted": "01 - 11 Desember 2026",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 26
      },
      {
        "id": "evt_2026_2027_mbkm_27",
        "title": "Pengisian Nilai Mata Kuliah Rekognisi melalui Program Studi dalam SIA Akademik",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2026-12-14",
        "endDate": "2026-12-23",
        "date": [
          "2026-12-14",
          "2026-12-23"
        ],
        "dateFormatted": "14 - 23 Desember 2026",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 27
      },
      {
        "id": "evt_2026_2027_mkwu_28",
        "title": "Pendaftaran Mata Kuliah dan Dosen Pengajar",
        "type": "tidak-libur",
        "category": "mkwu",
        "categoryLabel": "Mata Kuliah Wajib Umum",
        "startDate": "2026-07-01",
        "endDate": "2026-07-17",
        "date": [
          "2026-07-01",
          "2026-07-17"
        ],
        "dateFormatted": "01 - 17 Juli 2026",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 28
      },
      {
        "id": "evt_2026_2027_mkwu_29",
        "title": "Penetapan Daftar Mata Kuliah dan Dosen Pengajar",
        "type": "tidak-libur",
        "category": "mkwu",
        "categoryLabel": "Mata Kuliah Wajib Umum",
        "startDate": "2026-07-20",
        "endDate": "2026-07-24",
        "date": [
          "2026-07-20",
          "2026-07-24"
        ],
        "dateFormatted": "20 - 24 Juli 2026",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 29
      },
      {
        "id": "evt_2026_2027_mkwu_30",
        "title": "Pengumuman Jadwal Perkuliahan",
        "type": "tidak-libur",
        "category": "mkwu",
        "categoryLabel": "Mata Kuliah Wajib Umum",
        "startDate": "2026-07-31",
        "endDate": "2026-07-31",
        "date": [
          "2026-07-31",
          "2026-07-31"
        ],
        "dateFormatted": "31 Juli 2026",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 30
      },
      {
        "id": "evt_2026_2027_mkwu_31",
        "title": "Pendaftaran Peserta MKWU",
        "type": "tidak-libur",
        "category": "mkwu",
        "categoryLabel": "Mata Kuliah Wajib Umum",
        "startDate": "2026-08-02",
        "endDate": "2026-08-16",
        "date": [
          "2026-08-02",
          "2026-08-16"
        ],
        "dateFormatted": "02 - 16 Agustus 2026",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 31
      },
      {
        "id": "evt_2026_2027_mkwu_32",
        "title": "Penetapan SK Mengajar",
        "type": "tidak-libur",
        "category": "mkwu",
        "categoryLabel": "Mata Kuliah Wajib Umum",
        "startDate": "2026-08-23",
        "endDate": "2026-08-23",
        "date": [
          "2026-08-23",
          "2026-08-23"
        ],
        "dateFormatted": "23 Agustus 2026",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 32
      },
      {
        "id": "evt_2026_2027_evaluasi-masa-studi_33",
        "title": "Sosialisasi Evaluasi ke Fakultas",
        "type": "tidak-libur",
        "category": "evaluasi-masa-studi",
        "categoryLabel": "Evaluasi Masa Studi",
        "startDate": "2027-01-18",
        "endDate": "2027-01-18",
        "date": [
          "2027-01-18",
          "2027-01-18"
        ],
        "dateFormatted": "18 Januari 2027",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 33
      },
      {
        "id": "evt_2026_2027_evaluasi-masa-studi_34",
        "title": "Evaluasi Periode Ganjil di Fakultas",
        "type": "tidak-libur",
        "category": "evaluasi-masa-studi",
        "categoryLabel": "Evaluasi Masa Studi",
        "startDate": "2027-01-20",
        "endDate": "2027-01-22",
        "date": [
          "2027-01-20",
          "2027-01-22"
        ],
        "dateFormatted": "20 - 22 Januari 2027",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 34
      },
      {
        "id": "evt_2026_2027_evaluasi-masa-studi_35",
        "title": "Penyampaian Hasil Evaluasi Periode Ganjil Mahasiswa",
        "type": "tidak-libur",
        "category": "evaluasi-masa-studi",
        "categoryLabel": "Evaluasi Masa Studi",
        "startDate": "2027-01-26",
        "endDate": "2027-01-26",
        "date": [
          "2027-01-26",
          "2027-01-26"
        ],
        "dateFormatted": "26 Januari 2027",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 35
      },
      {
        "id": "evt_2026_2027_evaluasi-masa-studi_36",
        "title": "Penerbitan SK Rektor Tentang Hasil Evaluasi Periode Ganjil Akhir Studi",
        "type": "tidak-libur",
        "category": "evaluasi-masa-studi",
        "categoryLabel": "Evaluasi Masa Studi",
        "startDate": "2027-01-31",
        "endDate": "2027-01-31",
        "date": [
          "2027-01-31",
          "2027-01-31"
        ],
        "dateFormatted": "31 Januari 2027",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 36
      },
      {
        "id": "evt_2026_2027_dies-wisuda_37",
        "title": "Dies Natalis",
        "type": "tidak-libur",
        "category": "dies-wisuda",
        "categoryLabel": "Dies Natalis dan Wisuda",
        "startDate": "2026-08-20",
        "endDate": "2026-08-20",
        "date": [
          "2026-08-20",
          "2026-08-20"
        ],
        "dateFormatted": "20 Agustus 2026",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 37
      },
      {
        "id": "evt_2026_2027_dies-wisuda_38",
        "title": "Pendaftaran Wisuda Periode I",
        "type": "tidak-libur",
        "category": "dies-wisuda",
        "categoryLabel": "Dies Natalis dan Wisuda",
        "startDate": "2026-10-23",
        "endDate": "2026-10-23",
        "date": [
          "2026-10-23",
          "2026-10-23"
        ],
        "dateFormatted": "23 Oktober 2026",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 38
      },
      {
        "id": "evt_2026_2027_dies-wisuda_39",
        "title": "Penyerahan Berkas Wisuda Periode I",
        "type": "tidak-libur",
        "category": "dies-wisuda",
        "categoryLabel": "Dies Natalis dan Wisuda",
        "startDate": "2026-10-28",
        "endDate": "2026-10-28",
        "date": [
          "2026-10-28",
          "2026-10-28"
        ],
        "dateFormatted": "28 Oktober 2026",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 39
      },
      {
        "id": "evt_2026_2027_dies-wisuda_40",
        "title": "Wisuda Periode I",
        "type": "tidak-libur",
        "category": "dies-wisuda",
        "categoryLabel": "Dies Natalis dan Wisuda",
        "startDate": "2026-11-27",
        "endDate": "2026-11-28",
        "date": [
          "2026-11-27",
          "2026-11-28"
        ],
        "dateFormatted": "27 - 28 November 2026",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 40
      },
      {
        "id": "evt_2026_2027_dies-wisuda_41",
        "title": "Pendaftaran Wisuda Periode II",
        "type": "tidak-libur",
        "category": "dies-wisuda",
        "categoryLabel": "Dies Natalis dan Wisuda",
        "startDate": "2026-12-23",
        "endDate": "2026-12-23",
        "date": [
          "2026-12-23",
          "2026-12-23"
        ],
        "dateFormatted": "23 Desember 2026",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 41
      },
      {
        "id": "evt_2026_2027_dies-wisuda_42",
        "title": "Penyerahan Berkas Wisuda Periode II",
        "type": "tidak-libur",
        "category": "dies-wisuda",
        "categoryLabel": "Dies Natalis dan Wisuda",
        "startDate": "2026-12-31",
        "endDate": "2026-12-31",
        "date": [
          "2026-12-31",
          "2026-12-31"
        ],
        "dateFormatted": "31 Desember 2026",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 42
      },
      {
        "id": "evt_2026_2027_dies-wisuda_43",
        "title": "Wisuda Periode II",
        "type": "tidak-libur",
        "category": "dies-wisuda",
        "categoryLabel": "Dies Natalis dan Wisuda",
        "startDate": "2027-01-29",
        "endDate": "2027-01-30",
        "date": [
          "2027-01-29",
          "2027-01-30"
        ],
        "dateFormatted": "29 - 30 Januari 2027",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 43
      },
      {
        "id": "evt_2026_2027_registrasi_44",
        "title": "Heregistrasi",
        "type": "tidak-libur",
        "category": "registrasi",
        "categoryLabel": "Registrasi Akademik",
        "startDate": "2027-01-11",
        "endDate": "2027-01-21",
        "date": [
          "2027-01-11",
          "2027-01-21"
        ],
        "dateFormatted": "11 - 21 Januari 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 44
      },
      {
        "id": "evt_2026_2027_registrasi_45",
        "title": "Pembayaran UKT",
        "type": "tidak-libur",
        "category": "registrasi",
        "categoryLabel": "Registrasi Akademik",
        "startDate": "2027-01-11",
        "endDate": "2027-01-21",
        "date": [
          "2027-01-11",
          "2027-01-21"
        ],
        "dateFormatted": "11 - 21 Januari 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 45
      },
      {
        "id": "evt_2026_2027_registrasi_46",
        "title": "Pengisian KRS",
        "type": "tidak-libur",
        "category": "registrasi",
        "categoryLabel": "Registrasi Akademik",
        "startDate": "2027-01-12",
        "endDate": "2027-01-22",
        "date": [
          "2027-01-12",
          "2027-01-22"
        ],
        "dateFormatted": "12 - 22 Januari 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 46
      },
      {
        "id": "evt_2026_2027_registrasi_47",
        "title": "Perbaikan KRS",
        "type": "tidak-libur",
        "category": "registrasi",
        "categoryLabel": "Registrasi Akademik",
        "startDate": "2027-02-01",
        "endDate": "2027-02-05",
        "date": [
          "2027-02-01",
          "2027-02-05"
        ],
        "dateFormatted": "01 - 05 Februari 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 47
      },
      {
        "id": "evt_2026_2027_registrasi_48",
        "title": "Batas Akhir Pengajuan Aktif Kuliah Kembali (AKK)",
        "type": "tidak-libur",
        "category": "registrasi",
        "categoryLabel": "Registrasi Akademik",
        "startDate": "2027-01-08",
        "endDate": "2027-01-08",
        "date": [
          "2027-01-08",
          "2027-01-08"
        ],
        "dateFormatted": "08 Januari 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 48
      },
      {
        "id": "evt_2026_2027_registrasi_49",
        "title": "Batas Akhir Pengajuan Penundaan Kegiatan Akademik (PKA)",
        "type": "tidak-libur",
        "category": "registrasi",
        "categoryLabel": "Registrasi Akademik",
        "startDate": "2027-01-22",
        "endDate": "2027-01-22",
        "date": [
          "2027-01-22",
          "2027-01-22"
        ],
        "dateFormatted": "22 Januari 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 49
      },
      {
        "id": "evt_2026_2027_perkuliahan_50",
        "title": "Perkuliahan dan Praktikum",
        "type": "tidak-libur",
        "category": "perkuliahan",
        "categoryLabel": "Kegiatan Akademik Perkuliahan",
        "startDate": "2027-01-25",
        "endDate": "2027-03-12",
        "date": [
          "2027-01-25",
          "2027-03-12"
        ],
        "dateFormatted": "25 Januari - 12 Maret 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 50
      },
      {
        "id": "evt_2026_2027_perkuliahan_51",
        "title": "Ujian Tengah Semester",
        "type": "tidak-libur",
        "category": "perkuliahan",
        "categoryLabel": "Kegiatan Akademik Perkuliahan",
        "startDate": "2027-03-22",
        "endDate": "2027-04-02",
        "date": [
          "2027-03-22",
          "2027-04-02"
        ],
        "dateFormatted": "22 Maret - 02 April 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 51
      },
      {
        "id": "evt_2026_2027_perkuliahan_52",
        "title": "Perkuliahan dan Praktikum",
        "type": "tidak-libur",
        "category": "perkuliahan",
        "categoryLabel": "Kegiatan Akademik Perkuliahan",
        "startDate": "2027-04-05",
        "endDate": "2027-05-21",
        "date": [
          "2027-04-05",
          "2027-05-21"
        ],
        "dateFormatted": "05 April - 21 Mei 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 52
      },
      {
        "id": "evt_2026_2027_perkuliahan_53",
        "title": "Ujian Akhir Semester",
        "type": "tidak-libur",
        "category": "perkuliahan",
        "categoryLabel": "Kegiatan Akademik Perkuliahan",
        "startDate": "2027-05-24",
        "endDate": "2027-06-04",
        "date": [
          "2027-05-24",
          "2027-06-04"
        ],
        "dateFormatted": "24 Mei - 04 Juni 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 53
      },
      {
        "id": "evt_2026_2027_perkuliahan_54",
        "title": "Penilaian Ujian Akhir Semester",
        "type": "tidak-libur",
        "category": "perkuliahan",
        "categoryLabel": "Kegiatan Akademik Perkuliahan",
        "startDate": "2027-05-25",
        "endDate": "2027-06-11",
        "date": [
          "2027-05-25",
          "2027-06-11"
        ],
        "dateFormatted": "25 Mei - 11 Juni 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 54
      },
      {
        "id": "evt_2026_2027_perkuliahan_55",
        "title": "Masa Sanggah Nilai Ujian Akhir Semester",
        "type": "tidak-libur",
        "category": "perkuliahan",
        "categoryLabel": "Kegiatan Akademik Perkuliahan",
        "startDate": "2027-06-14",
        "endDate": "2027-06-16",
        "date": [
          "2027-06-14",
          "2027-06-16"
        ],
        "dateFormatted": "14 - 16 Juni 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 55
      },
      {
        "id": "evt_2026_2027_perkuliahan_56",
        "title": "Masa Akhir Studi",
        "type": "tidak-libur",
        "category": "perkuliahan",
        "categoryLabel": "Kegiatan Akademik Perkuliahan",
        "startDate": "2027-07-23",
        "endDate": "2027-07-23",
        "date": [
          "2027-07-23",
          "2027-07-23"
        ],
        "dateFormatted": "23 Juli 2027",
        "semester": "genap",
        "time": null,
        "description": "Tanggal Terakhir Pelaksanaan Ujian Akhir Studi",
        "link": null,
        "index": 56
      },
      {
        "id": "evt_2026_2027_perkuliahan_57",
        "title": "Pengisian Data SIA",
        "type": "tidak-libur",
        "category": "perkuliahan",
        "categoryLabel": "Kegiatan Akademik Perkuliahan",
        "startDate": "2027-07-01",
        "endDate": "2027-07-31",
        "date": [
          "2027-07-01",
          "2027-07-31"
        ],
        "dateFormatted": "01 - 31 Juli 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 57
      },
      {
        "id": "evt_2026_2027_perkuliahan_58",
        "title": "Pelaporan Biodata dan Histori Mahasiswa; Mata Kuliah dan Kurikulum; dan Kelas Perkuliahan (Check Point 1)",
        "type": "tidak-libur",
        "category": "perkuliahan",
        "categoryLabel": "Kegiatan Akademik Perkuliahan",
        "startDate": "2027-04-01",
        "endDate": "2027-04-30",
        "date": [
          "2027-04-01",
          "2027-04-30"
        ],
        "dateFormatted": "01 - 30 April 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 58
      },
      {
        "id": "evt_2026_2027_perkuliahan_59",
        "title": "Pelaporan Nilai dan Kelulusan (Check Point 2)",
        "type": "tidak-libur",
        "category": "perkuliahan",
        "categoryLabel": "Kegiatan Akademik Perkuliahan",
        "startDate": "2027-08-01",
        "endDate": "2027-08-31",
        "date": [
          "2027-08-01",
          "2027-08-31"
        ],
        "dateFormatted": "01 - 31 Agustus 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 59
      },
      {
        "id": "evt_2026_2027_semester-antara_60",
        "title": "Pengumuman dan Penawaran Mata Kuliah di Fakultas",
        "type": "tidak-libur",
        "category": "semester-antara",
        "categoryLabel": "Semester Antara",
        "startDate": "2027-06-17",
        "endDate": "2027-06-18",
        "date": [
          "2027-06-17",
          "2027-06-18"
        ],
        "dateFormatted": "17 - 18 Juni 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 60
      },
      {
        "id": "evt_2026_2027_semester-antara_61",
        "title": "Pengisian KRS",
        "type": "tidak-libur",
        "category": "semester-antara",
        "categoryLabel": "Semester Antara",
        "startDate": "2027-06-17",
        "endDate": "2027-06-18",
        "date": [
          "2027-06-17",
          "2027-06-18"
        ],
        "dateFormatted": "17 - 18 Juni 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 61
      },
      {
        "id": "evt_2026_2027_semester-antara_62",
        "title": "Verifikasi Kuota Mata Kuliah oleh PSI",
        "type": "tidak-libur",
        "category": "semester-antara",
        "categoryLabel": "Semester Antara",
        "startDate": "2027-06-21",
        "endDate": "2027-06-22",
        "date": [
          "2027-06-21",
          "2027-06-22"
        ],
        "dateFormatted": "21 - 22 Juni 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 62
      },
      {
        "id": "evt_2026_2027_semester-antara_63",
        "title": "Verifikasi Kuota Mata Kuliah oleh Fakultas",
        "type": "tidak-libur",
        "category": "semester-antara",
        "categoryLabel": "Semester Antara",
        "startDate": "2027-06-23",
        "endDate": "2027-06-24",
        "date": [
          "2027-06-23",
          "2027-06-24"
        ],
        "dateFormatted": "23 - 24 Juni 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 63
      },
      {
        "id": "evt_2026_2027_semester-antara_64",
        "title": "Pembayaran UKT Semester Antara",
        "type": "tidak-libur",
        "category": "semester-antara",
        "categoryLabel": "Semester Antara",
        "startDate": "2027-06-23",
        "endDate": "2027-06-26",
        "date": [
          "2027-06-23",
          "2027-06-26"
        ],
        "dateFormatted": "23 - 26 Juni 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 64
      },
      {
        "id": "evt_2026_2027_semester-antara_65",
        "title": "Perkuliahan",
        "type": "tidak-libur",
        "category": "semester-antara",
        "categoryLabel": "Semester Antara",
        "startDate": "2027-06-28",
        "endDate": "2027-07-23",
        "date": [
          "2027-06-28",
          "2027-07-23"
        ],
        "dateFormatted": "28 Juni - 23 Juli 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 65
      },
      {
        "id": "evt_2026_2027_semester-antara_66",
        "title": "Ujian Tengah Semester (UTS)",
        "type": "tidak-libur",
        "category": "semester-antara",
        "categoryLabel": "Semester Antara",
        "startDate": "2027-07-06",
        "endDate": "2027-07-08",
        "date": [
          "2027-07-06",
          "2027-07-08"
        ],
        "dateFormatted": "06 - 08 Juli 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 66
      },
      {
        "id": "evt_2026_2027_semester-antara_67",
        "title": "Ujian Akhir Semester (UAS)",
        "type": "tidak-libur",
        "category": "semester-antara",
        "categoryLabel": "Semester Antara",
        "startDate": "2027-07-26",
        "endDate": "2027-07-28",
        "date": [
          "2027-07-26",
          "2027-07-28"
        ],
        "dateFormatted": "26 - 28 Juli 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 67
      },
      {
        "id": "evt_2026_2027_semester-antara_68",
        "title": "Penilaian Ujian Akhir",
        "type": "tidak-libur",
        "category": "semester-antara",
        "categoryLabel": "Semester Antara",
        "startDate": "2027-07-27",
        "endDate": "2027-07-30",
        "date": [
          "2027-07-27",
          "2027-07-30"
        ],
        "dateFormatted": "27 - 30 Juli 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 68
      },
      {
        "id": "evt_2026_2027_semester-antara_69",
        "title": "Pengisian Data SIA",
        "type": "tidak-libur",
        "category": "semester-antara",
        "categoryLabel": "Semester Antara",
        "startDate": "2027-08-01",
        "endDate": "2027-08-31",
        "date": [
          "2027-08-01",
          "2027-08-31"
        ],
        "dateFormatted": "01 - 31 Agustus 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 69
      },
      {
        "id": "evt_2026_2027_semester-antara_70",
        "title": "Pelaporan (Check Point)",
        "type": "tidak-libur",
        "category": "semester-antara",
        "categoryLabel": "Semester Antara",
        "startDate": "2027-09-01",
        "endDate": "2027-09-30",
        "date": [
          "2027-09-01",
          "2027-09-30"
        ],
        "dateFormatted": "01 - 30 September 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 70
      },
      {
        "id": "evt_2026_2027_mbkm_71",
        "title": "Gathering dengan Mitra dan Sosialisasi ke Program Studi Pelaksanaan PLPS Mitra",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2026-12-01",
        "endDate": "2026-12-18",
        "date": [
          "2026-12-01",
          "2026-12-18"
        ],
        "dateFormatted": "01 - 18 Desember 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 71
      },
      {
        "id": "evt_2026_2027_mbkm_72",
        "title": "Pendaftaran Mahasiswa Mitra USU dan Mitra Program Studi/Fakultas",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2026-12-21",
        "endDate": "2026-12-28",
        "date": [
          "2026-12-21",
          "2026-12-28"
        ],
        "dateFormatted": "21 - 28 Desember 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 72
      },
      {
        "id": "evt_2026_2027_mbkm_73",
        "title": "Penyusunan Kuota Peserta Magang",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2026-12-29",
        "endDate": "2027-01-04",
        "date": [
          "2026-12-29",
          "2027-01-04"
        ],
        "dateFormatted": "29 Desember 2026 - 04 Januari 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 73
      },
      {
        "id": "evt_2026_2027_mbkm_74",
        "title": "Pengumuman Lokasi Magang Mitra USU",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2027-01-05",
        "endDate": "2027-01-06",
        "date": [
          "2027-01-05",
          "2027-01-06"
        ],
        "dateFormatted": "05 - 06 Januari 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 74
      },
      {
        "id": "evt_2026_2027_mbkm_75",
        "title": "Penentuan Dosen Pendamping Lapangan dan Rekognisi",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2027-01-07",
        "endDate": "2027-01-08",
        "date": [
          "2027-01-07",
          "2027-01-08"
        ],
        "dateFormatted": "07 - 08 Januari 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 75
      },
      {
        "id": "evt_2026_2027_mbkm_76",
        "title": "Penetapan SK Mahasiswa dan DPL",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2027-01-11",
        "endDate": "2027-01-11",
        "date": [
          "2027-01-11",
          "2027-01-11"
        ],
        "dateFormatted": "11 Januari 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 76
      },
      {
        "id": "evt_2026_2027_mbkm_77",
        "title": "Pengisian KRS PLPS",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2027-01-12",
        "endDate": "2027-01-25",
        "date": [
          "2027-01-12",
          "2027-01-25"
        ],
        "dateFormatted": "12 - 25 Januari 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 77
      },
      {
        "id": "evt_2026_2027_mbkm_78",
        "title": "Pengarahan kepada Mahasiswa Peserta PLPS",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2027-01-25",
        "endDate": "2027-01-25",
        "date": [
          "2027-01-25",
          "2027-01-25"
        ],
        "dateFormatted": "25 Januari 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 78
      },
      {
        "id": "evt_2026_2027_mbkm_79",
        "title": "Pelaksanaan Kegiatan PLPS",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2027-01-25",
        "endDate": "2027-05-21",
        "date": [
          "2027-01-25",
          "2027-05-21"
        ],
        "dateFormatted": "25 Januari - 21 Mei 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 79
      },
      {
        "id": "evt_2026_2027_mbkm_80",
        "title": "Monitoring",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2027-03-15",
        "endDate": "2027-03-19",
        "date": [
          "2027-03-15",
          "2027-03-19"
        ],
        "dateFormatted": "15 - 19 Maret 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 80
      },
      {
        "id": "evt_2026_2027_mbkm_81",
        "title": "Penilaian Mahasiswa oleh Mitra",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2027-05-24",
        "endDate": "2027-05-31",
        "date": [
          "2027-05-24",
          "2027-05-31"
        ],
        "dateFormatted": "24 - 31 Mei 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 81
      },
      {
        "id": "evt_2026_2027_mbkm_82",
        "title": "Pengisian Nilai Mata Kuliah Rekognisi melalui Program Studi dalam SIA Akademik",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2027-06-01",
        "endDate": "2027-06-11",
        "date": [
          "2027-06-01",
          "2027-06-11"
        ],
        "dateFormatted": "01 - 11 Juni 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 82
      },
      {
        "id": "evt_2026_2027_mkwu_83",
        "title": "Pendaftaran Mata Kuliah dan Dosen Pengajar",
        "type": "tidak-libur",
        "category": "mkwu",
        "categoryLabel": "Mata Kuliah Wajib Umum",
        "startDate": "2026-12-14",
        "endDate": "2026-12-24",
        "date": [
          "2026-12-14",
          "2026-12-24"
        ],
        "dateFormatted": "14 - 24 Desember 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 83
      },
      {
        "id": "evt_2026_2027_mkwu_84",
        "title": "Penetapan Daftar Mata Kuliah dan Dosen Pengajar",
        "type": "tidak-libur",
        "category": "mkwu",
        "categoryLabel": "Mata Kuliah Wajib Umum",
        "startDate": "2026-12-28",
        "endDate": "2026-12-31",
        "date": [
          "2026-12-28",
          "2026-12-31"
        ],
        "dateFormatted": "28 - 31 Desember 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 84
      },
      {
        "id": "evt_2026_2027_mkwu_85",
        "title": "Pengumuman Jadwal Perkuliahan",
        "type": "tidak-libur",
        "category": "mkwu",
        "categoryLabel": "Mata Kuliah Wajib Umum",
        "startDate": "2027-01-08",
        "endDate": "2027-01-08",
        "date": [
          "2027-01-08",
          "2027-01-08"
        ],
        "dateFormatted": "08 Januari 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 85
      },
      {
        "id": "evt_2026_2027_mkwu_86",
        "title": "Pendaftaran Peserta MKWU",
        "type": "tidak-libur",
        "category": "mkwu",
        "categoryLabel": "Mata Kuliah Wajib Umum",
        "startDate": "2027-01-12",
        "endDate": "2027-01-24",
        "date": [
          "2027-01-12",
          "2027-01-24"
        ],
        "dateFormatted": "12 - 24 Januari 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 86
      },
      {
        "id": "evt_2026_2027_mkwu_87",
        "title": "Penetapan SK Mengajar",
        "type": "tidak-libur",
        "category": "mkwu",
        "categoryLabel": "Mata Kuliah Wajib Umum",
        "startDate": "2027-02-01",
        "endDate": "2027-02-01",
        "date": [
          "2027-02-01",
          "2027-02-01"
        ],
        "dateFormatted": "01 Februari 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 87
      },
      {
        "id": "evt_2026_2027_evaluasi-masa-studi_88",
        "title": "Sosialisasi Evaluasi ke Fakultas",
        "type": "tidak-libur",
        "category": "evaluasi-masa-studi",
        "categoryLabel": "Evaluasi Masa Studi",
        "startDate": "2027-06-28",
        "endDate": "2027-06-28",
        "date": [
          "2027-06-28",
          "2027-06-28"
        ],
        "dateFormatted": "28 Juni 2027",
        "semester": "genap",
        "time": null,
        "description": "Pengumuman dan surat permintaan",
        "link": null,
        "index": 88
      },
      {
        "id": "evt_2026_2027_evaluasi-masa-studi_89",
        "title": "Evaluasi Periode Genap di Fakultas",
        "type": "tidak-libur",
        "category": "evaluasi-masa-studi",
        "categoryLabel": "Evaluasi Masa Studi",
        "startDate": "2027-06-30",
        "endDate": "2027-07-01",
        "date": [
          "2027-06-30",
          "2027-07-01"
        ],
        "dateFormatted": "30 Juni - 01 Juli 2027",
        "semester": "genap",
        "time": null,
        "description": "Evaluasi yang dilaksanakan adalah evaluasi semester genap dan evaluasi akhir masa studi seluruh mahasiswa",
        "link": null,
        "index": 89
      },
      {
        "id": "evt_2026_2027_evaluasi-masa-studi_90",
        "title": "Penyampaian Hasil Evaluasi Periode Genap Mahasiswa",
        "type": "tidak-libur",
        "category": "evaluasi-masa-studi",
        "categoryLabel": "Evaluasi Masa Studi",
        "startDate": "2027-07-06",
        "endDate": "2027-07-06",
        "date": [
          "2027-07-06",
          "2027-07-06"
        ],
        "dateFormatted": "06 Juli 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 90
      },
      {
        "id": "evt_2026_2027_evaluasi-masa-studi_91",
        "title": "Penerbitan SK Rektor Tentang Hasil Evaluasi Periode Genap Akhir Studi",
        "type": "tidak-libur",
        "category": "evaluasi-masa-studi",
        "categoryLabel": "Evaluasi Masa Studi",
        "startDate": "2027-07-10",
        "endDate": "2027-07-10",
        "date": [
          "2027-07-10",
          "2027-07-10"
        ],
        "dateFormatted": "10 Juli 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 91
      },
      {
        "id": "evt_2026_2027_dies-wisuda_92",
        "title": "Dies Natalis",
        "type": "tidak-libur",
        "category": "dies-wisuda",
        "categoryLabel": "Dies Natalis dan Wisuda",
        "startDate": "2026-08-20",
        "endDate": "2026-08-20",
        "date": [
          "2026-08-20",
          "2026-08-20"
        ],
        "dateFormatted": "20 Agustus 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 92
      },
      {
        "id": "evt_2026_2027_dies-wisuda_93",
        "title": "Pendaftaran Wisuda Periode III",
        "type": "tidak-libur",
        "category": "dies-wisuda",
        "categoryLabel": "Dies Natalis dan Wisuda",
        "startDate": "2027-04-16",
        "endDate": "2027-04-16",
        "date": [
          "2027-04-16",
          "2027-04-16"
        ],
        "dateFormatted": "16 April 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 93
      },
      {
        "id": "evt_2026_2027_dies-wisuda_94",
        "title": "Penyerahan Berkas Wisuda Periode III",
        "type": "tidak-libur",
        "category": "dies-wisuda",
        "categoryLabel": "Dies Natalis dan Wisuda",
        "startDate": "2027-04-22",
        "endDate": "2027-04-22",
        "date": [
          "2027-04-22",
          "2027-04-22"
        ],
        "dateFormatted": "22 April 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 94
      },
      {
        "id": "evt_2026_2027_dies-wisuda_95",
        "title": "Wisuda Periode III",
        "type": "tidak-libur",
        "category": "dies-wisuda",
        "categoryLabel": "Dies Natalis dan Wisuda",
        "startDate": "2027-05-21",
        "endDate": "2027-05-22",
        "date": [
          "2027-05-21",
          "2027-05-22"
        ],
        "dateFormatted": "21 - 22 Mei 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 95
      },
      {
        "id": "evt_2026_2027_dies-wisuda_96",
        "title": "Pendaftaran Wisuda Periode IV",
        "type": "tidak-libur",
        "category": "dies-wisuda",
        "categoryLabel": "Dies Natalis dan Wisuda",
        "startDate": "2027-07-16",
        "endDate": "2027-07-16",
        "date": [
          "2027-07-16",
          "2027-07-16"
        ],
        "dateFormatted": "16 Juli 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 96
      },
      {
        "id": "evt_2026_2027_dies-wisuda_97",
        "title": "Penyerahan Berkas Wisuda Periode IV",
        "type": "tidak-libur",
        "category": "dies-wisuda",
        "categoryLabel": "Dies Natalis dan Wisuda",
        "startDate": "2027-07-21",
        "endDate": "2027-07-21",
        "date": [
          "2027-07-21",
          "2027-07-21"
        ],
        "dateFormatted": "21 Juli 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 97
      },
      {
        "id": "evt_2026_2027_dies-wisuda_98",
        "title": "Wisuda Periode IV",
        "type": "tidak-libur",
        "category": "dies-wisuda",
        "categoryLabel": "Dies Natalis dan Wisuda",
        "startDate": "2027-08-20",
        "endDate": "2027-08-21",
        "date": [
          "2027-08-20",
          "2027-08-21"
        ],
        "dateFormatted": "20 - 21 Agustus 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 98
      },
      {
        "id": "evt_2026_2027_libur_99",
        "title": "Tahun Baru Islam",
        "type": "libur",
        "category": "libur",
        "categoryLabel": "Hari Libur Nasional & Cuti Bersama",
        "startDate": "2026-06-16",
        "endDate": "2026-06-16",
        "date": [
          "2026-06-16",
          "2026-06-16"
        ],
        "dateFormatted": "16 Juni 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 99
      },
      {
        "id": "evt_2026_2027_libur_100",
        "title": "Hari Kemerdekaan Republik Indonesia",
        "type": "libur",
        "category": "libur",
        "categoryLabel": "Hari Libur Nasional & Cuti Bersama",
        "startDate": "2026-08-17",
        "endDate": "2026-08-17",
        "date": [
          "2026-08-17",
          "2026-08-17"
        ],
        "dateFormatted": "17 Agustus 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 100
      },
      {
        "id": "evt_2026_2027_libur_101",
        "title": "Maulid Nabi Muhammad",
        "type": "libur",
        "category": "libur",
        "categoryLabel": "Hari Libur Nasional & Cuti Bersama",
        "startDate": "2026-08-25",
        "endDate": "2026-08-25",
        "date": [
          "2026-08-25",
          "2026-08-25"
        ],
        "dateFormatted": "25 Agustus 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 101
      },
      {
        "id": "evt_2026_2027_libur_102",
        "title": "Natal dan Tahun Baru",
        "type": "libur",
        "category": "libur",
        "categoryLabel": "Hari Libur Nasional & Cuti Bersama",
        "startDate": "2026-12-24",
        "endDate": "2026-12-25",
        "date": [
          "2026-12-24",
          "2026-12-25"
        ],
        "dateFormatted": "24 - 25 Desember 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 102
      },
      {
        "id": "evt_2026_2027_libur_103",
        "title": "Cuti Bersama Natal dan Tahun Baru",
        "type": "cuti-bersama",
        "category": "libur",
        "categoryLabel": "Hari Libur Nasional & Cuti Bersama",
        "startDate": "2026-12-25",
        "endDate": "2026-12-31",
        "date": [
          "2026-12-25",
          "2026-12-31"
        ],
        "dateFormatted": "25 - 31 Desember 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 103
      },
      {
        "id": "evt_2026_2027_libur_104",
        "title": "Tahun Baru Masehi",
        "type": "libur",
        "category": "libur",
        "categoryLabel": "Hari Libur Nasional & Cuti Bersama",
        "startDate": "2027-01-01",
        "endDate": "2027-01-01",
        "date": [
          "2027-01-01",
          "2027-01-01"
        ],
        "dateFormatted": "01 Januari 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 104
      },
      {
        "id": "evt_2026_2027_libur_105",
        "title": "Isra' Mi'raj Nabi Muhammad",
        "type": "libur",
        "category": "libur",
        "categoryLabel": "Hari Libur Nasional & Cuti Bersama",
        "startDate": "2027-01-05",
        "endDate": "2027-01-05",
        "date": [
          "2027-01-05",
          "2027-01-05"
        ],
        "dateFormatted": "05 Januari 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 105
      },
      {
        "id": "evt_2026_2027_libur_106",
        "title": "Tahun Baru Imlek",
        "type": "libur",
        "category": "libur",
        "categoryLabel": "Hari Libur Nasional & Cuti Bersama",
        "startDate": "2027-02-06",
        "endDate": "2027-02-06",
        "date": [
          "2027-02-06",
          "2027-02-06"
        ],
        "dateFormatted": "06 Februari 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 106
      },
      {
        "id": "evt_2026_2027_libur_107",
        "title": "Hari Suci Nyepi Tahun Baru Saka",
        "type": "libur",
        "category": "libur",
        "categoryLabel": "Hari Libur Nasional & Cuti Bersama",
        "startDate": "2027-03-09",
        "endDate": "2027-03-09",
        "date": [
          "2027-03-09",
          "2027-03-09"
        ],
        "dateFormatted": "09 Maret 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 107
      },
      {
        "id": "evt_2026_2027_libur_108",
        "title": "Hari Raya Idul Fitri",
        "type": "libur",
        "category": "libur",
        "categoryLabel": "Hari Libur Nasional & Cuti Bersama",
        "startDate": "2027-03-10",
        "endDate": "2027-03-10",
        "date": [
          "2027-03-10",
          "2027-03-10"
        ],
        "dateFormatted": "10 Maret 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 108
      },
      {
        "id": "evt_2026_2027_libur_109",
        "title": "Cuti Bersama Hari Raya Idul Fitri",
        "type": "cuti-bersama",
        "category": "libur",
        "categoryLabel": "Hari Libur Nasional & Cuti Bersama",
        "startDate": "2027-03-11",
        "endDate": "2027-03-11",
        "date": [
          "2027-03-11",
          "2027-03-11"
        ],
        "dateFormatted": "11 Maret 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 109
      },
      {
        "id": "evt_2026_2027_libur_110",
        "title": "Jum'at Agung",
        "type": "libur",
        "category": "libur",
        "categoryLabel": "Hari Libur Nasional & Cuti Bersama",
        "startDate": "2027-03-26",
        "endDate": "2027-03-26",
        "date": [
          "2027-03-26",
          "2027-03-26"
        ],
        "dateFormatted": "26 Maret 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 110
      },
      {
        "id": "evt_2026_2027_libur_111",
        "title": "Hari Buruh",
        "type": "libur",
        "category": "libur",
        "categoryLabel": "Hari Libur Nasional & Cuti Bersama",
        "startDate": "2027-05-01",
        "endDate": "2027-05-01",
        "date": [
          "2027-05-01",
          "2027-05-01"
        ],
        "dateFormatted": "01 Mei 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 111
      },
      {
        "id": "evt_2026_2027_libur_112",
        "title": "Kenaikan Isa Almasih",
        "type": "libur",
        "category": "libur",
        "categoryLabel": "Hari Libur Nasional & Cuti Bersama",
        "startDate": "2027-05-06",
        "endDate": "2027-05-06",
        "date": [
          "2027-05-06",
          "2027-05-06"
        ],
        "dateFormatted": "06 Mei 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 112
      },
      {
        "id": "evt_2026_2027_libur_113",
        "title": "Hari Raya Waisak",
        "type": "libur",
        "category": "libur",
        "categoryLabel": "Hari Libur Nasional & Cuti Bersama",
        "startDate": "2027-05-20",
        "endDate": "2027-05-20",
        "date": [
          "2027-05-20",
          "2027-05-20"
        ],
        "dateFormatted": "20 Mei 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 113
      },
      {
        "id": "evt_2026_2027_libur_114",
        "title": "Hari Lahir Pancasila",
        "type": "libur",
        "category": "libur",
        "categoryLabel": "Hari Libur Nasional & Cuti Bersama",
        "startDate": "2027-06-01",
        "endDate": "2027-06-01",
        "date": [
          "2027-06-01",
          "2027-06-01"
        ],
        "dateFormatted": "01 Juni 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 114
      },
      {
        "id": "evt_2026_2027_libur_115",
        "title": "Tahun Baru Islam",
        "type": "libur",
        "category": "libur",
        "categoryLabel": "Hari Libur Nasional & Cuti Bersama",
        "startDate": "2027-06-06",
        "endDate": "2027-06-06",
        "date": [
          "2027-06-06",
          "2027-06-06"
        ],
        "dateFormatted": "06 Juni 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 115
      },
      {
        "id": "evt_2026_2027_libur_116",
        "title": "Hari Raya Idul Adha",
        "type": "libur",
        "category": "libur",
        "categoryLabel": "Hari Libur Nasional & Cuti Bersama",
        "startDate": "2027-06-16",
        "endDate": "2027-06-16",
        "date": [
          "2027-06-16",
          "2027-06-16"
        ],
        "dateFormatted": "16 Juni 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 116
      },
      {
        "id": "evt_2026_2027_libur_117",
        "title": "Libur Semester",
        "type": "libur",
        "category": "libur",
        "categoryLabel": "Hari Libur Nasional & Cuti Bersama",
        "startDate": "2027-06-07",
        "endDate": "2027-07-16",
        "date": [
          "2027-06-07",
          "2027-07-16"
        ],
        "dateFormatted": "07 Juni - 16 Juli 2027",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 117
      }
    ],
    "totalEvents": 118,
    "lastSyncedAt": "2026-11-19T03:56:22.422Z",
    "sourceApi": "https://konten.usu.ac.id/api/post-usu?lang=id&path=%2Fid%2Fpendidikan%2Fkalender-akademik&site=USU&page_template=academic-calendar",
    "sourceWeb": "https://www.usu.ac.id/id/pendidikan/kalender-akademik"
  },
  {
    "id": 34691,
    "year": "2025/2026",
    "title": "Kalender Akademik Tahun Ajaran 2025/2026",
    "slug": "kalender-akademik-tahun-2024-2025",
    "pdfUrl": "https://konten.usu.ac.id/storage/satker/0/documents/SK_Kalender_Akademik_USU_25_26.pdf",
    "isActive": false,
    "sectionTypesOdd": {
      "registration": [
        "2025-08-01",
        "2025-08-16"
      ],
      "lecturePeriods": [
        "2025-08-18",
        "2025-12-05"
      ],
      "uts": [
        "2025-10-06",
        "2025-10-17"
      ],
      "uas": [
        "2025-12-08",
        "2025-12-19"
      ],
      "shortSemester": [],
      "graduations": [
        [
          "2025-10-25",
          "2025-10-26"
        ],
        [
          "2026-02-10",
          "2026-02-11"
        ]
      ],
      "holidays": []
    },
    "sectionTypesEven": {
      "registration": [
        "2026-01-12",
        "2026-01-30"
      ],
      "lecturePeriods": [
        "2026-02-02",
        "2026-05-29"
      ],
      "uts": [
        "2026-03-30",
        "2026-04-10"
      ],
      "uas": [
        "2026-06-01",
        "2026-06-12"
      ],
      "shortSemester": [
        "2026-06-25",
        "2026-07-31"
      ],
      "graduations": [
        [
          "2026-05-07",
          "2026-05-08"
        ],
        [
          "2026-08-26",
          "2026-08-27"
        ]
      ],
      "holidays": []
    },
    "oddStartEnd": [
      {
        "title": "Awal Semester Ganjil",
        "dateFormatted": "18 Agustus 2025",
        "description": "Awal perkuliahan dan praktikum semester ganjil",
        "link": ""
      },
      {
        "title": "Akhir Semester Ganjil",
        "dateFormatted": "05 Desember 2025",
        "description": "Jika sampai tanggal tersebut status mahasiswa belum lulus maka status mahasiswa menjadi aktif di semester selanjutnya",
        "link": ""
      }
    ],
    "evenStartEnd": [
      {
        "title": "Awal Semester Genap",
        "dateFormatted": "02 Februari 2026",
        "description": "Awal perkuliahan dan praktikum semester genap",
        "link": ""
      },
      {
        "title": "Akhir Semester Genap",
        "dateFormatted": "29 Mei 2026",
        "description": "Jika sampai tanggal tersebut status mahasiswa belum lulus maka status mahasiswa menjadi aktif di semester selanjutnya",
        "link": ""
      },
      {
        "title": "Awal Semester Antara",
        "dateFormatted": "25 Juni 2026",
        "description": "Awal perkuliahan semester antara",
        "link": ""
      },
      {
        "title": "Akhir Semester Antara",
        "dateFormatted": "31 Juli 2026",
        "description": "Akhir penilaian dan pelaporan semester antara",
        "link": ""
      }
    ],
    "events": [
      {
        "id": "evt_2025_2026_registrasi_0",
        "title": "Heregistrasi",
        "type": "tidak-libur",
        "category": "registrasi",
        "categoryLabel": "Registrasi Akademik",
        "startDate": "2025-08-01",
        "endDate": "2025-08-16",
        "date": [
          "2025-08-01",
          "2025-08-16"
        ],
        "dateFormatted": "01 - 16 Agustus 2025",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 0
      },
      {
        "id": "evt_2025_2026_registrasi_1",
        "title": "Pembayaran UKT",
        "type": "tidak-libur",
        "category": "registrasi",
        "categoryLabel": "Registrasi Akademik",
        "startDate": "2025-08-01",
        "endDate": "2025-08-16",
        "date": [
          "2025-08-01",
          "2025-08-16"
        ],
        "dateFormatted": "01 - 16 Agustus 2025",
        "semester": "ganjil",
        "time": null,
        "description": "Deskripsi Pembayaran UKT",
        "link": "https://satu.usu.ac.id/",
        "index": 1
      },
      {
        "id": "evt_2025_2026_registrasi_2",
        "title": "Pengisian KRS",
        "type": "tidak-libur",
        "category": "registrasi",
        "categoryLabel": "Registrasi Akademik",
        "startDate": "2025-08-02",
        "endDate": "2025-08-17",
        "date": [
          "2025-08-02",
          "2025-08-17"
        ],
        "dateFormatted": "02 - 17 Agustus 2025",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 2
      },
      {
        "id": "evt_2025_2026_registrasi_3",
        "title": "Perbaikan KRS",
        "type": "tidak-libur",
        "category": "registrasi",
        "categoryLabel": "Registrasi Akademik",
        "startDate": "2025-08-23",
        "endDate": "2025-08-29",
        "date": [
          "2025-08-23",
          "2025-08-29"
        ],
        "dateFormatted": "23 - 29 Agustus 2025",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 3
      },
      {
        "id": "evt_2025_2026_registrasi_4",
        "title": "Batas Akhir Pengajuan Aktif Kuliah Kembali (AKK)",
        "type": "tidak-libur",
        "category": "registrasi",
        "categoryLabel": "Registrasi Akademik",
        "startDate": "2025-07-31",
        "endDate": "2025-07-31",
        "date": [
          "2025-07-31",
          "2025-07-31"
        ],
        "dateFormatted": "31 Juli 2025",
        "semester": "ganjil",
        "time": null,
        "description": "Fakultas",
        "link": null,
        "index": 4
      },
      {
        "id": "evt_2025_2026_registrasi_5",
        "title": "Batas Akhir Pengajuan Penundaan Kegiatan Akademik (PKA)",
        "type": "tidak-libur",
        "category": "registrasi",
        "categoryLabel": "Registrasi Akademik",
        "startDate": "2025-08-16",
        "endDate": "2025-08-16",
        "date": [
          "2025-08-16",
          "2025-08-16"
        ],
        "dateFormatted": "16 Agustus 2025",
        "semester": "ganjil",
        "time": null,
        "description": "Biro Akademik",
        "link": null,
        "index": 5
      },
      {
        "id": "evt_2025_2026_perkuliahan_6",
        "title": "Perkuliahan dan Praktikum",
        "type": "tidak-libur",
        "category": "perkuliahan",
        "categoryLabel": "Kegiatan Akademik Perkuliahan",
        "startDate": "2025-08-18",
        "endDate": "2025-10-03",
        "date": [
          "2025-08-18",
          "2025-10-03"
        ],
        "dateFormatted": "18 Agustus - 03 Oktober 2025",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 6
      },
      {
        "id": "evt_2025_2026_perkuliahan_7",
        "title": "Ujian Tengah Semester",
        "type": "tidak-libur",
        "category": "perkuliahan",
        "categoryLabel": "Kegiatan Akademik Perkuliahan",
        "startDate": "2025-10-06",
        "endDate": "2025-10-17",
        "date": [
          "2025-10-06",
          "2025-10-17"
        ],
        "dateFormatted": "06 - 17 Oktober 2025",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 7
      },
      {
        "id": "evt_2025_2026_perkuliahan_8",
        "title": "Perkuliahan dan Praktikum",
        "type": "tidak-libur",
        "category": "perkuliahan",
        "categoryLabel": "Kegiatan Akademik Perkuliahan",
        "startDate": "2025-10-20",
        "endDate": "2025-12-05",
        "date": [
          "2025-10-20",
          "2025-12-05"
        ],
        "dateFormatted": "20 Oktober - 05 Desember 2025",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 8
      },
      {
        "id": "evt_2025_2026_perkuliahan_9",
        "title": "Ujian Akhir Semester",
        "type": "tidak-libur",
        "category": "perkuliahan",
        "categoryLabel": "Kegiatan Akademik Perkuliahan",
        "startDate": "2025-12-08",
        "endDate": "2025-12-19",
        "date": [
          "2025-12-08",
          "2025-12-19"
        ],
        "dateFormatted": "08 - 19 Desember 2025",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 9
      },
      {
        "id": "evt_2025_2026_perkuliahan_10",
        "title": "Penilaian Ujian Akhir Semester",
        "type": "tidak-libur",
        "category": "perkuliahan",
        "categoryLabel": "Kegiatan Akademik Perkuliahan",
        "startDate": "2025-12-09",
        "endDate": "2025-12-26",
        "date": [
          "2025-12-09",
          "2025-12-26"
        ],
        "dateFormatted": "09 - 26 Desember 2025",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 10
      },
      {
        "id": "evt_2025_2026_perkuliahan_11",
        "title": "Masa Akhir Studi",
        "type": "tidak-libur",
        "category": "perkuliahan",
        "categoryLabel": "Kegiatan Akademik Perkuliahan",
        "startDate": "2026-01-10",
        "endDate": "2026-01-10",
        "date": [
          "2026-01-10",
          "2026-01-10"
        ],
        "dateFormatted": "10 Januari 2026",
        "semester": "ganjil",
        "time": null,
        "description": "Tanggal terakhir Pelaksanaan Ujian Akhir Studi",
        "link": null,
        "index": 11
      },
      {
        "id": "evt_2025_2026_perkuliahan_12",
        "title": "Pengisian Data SIA",
        "type": "tidak-libur",
        "category": "perkuliahan",
        "categoryLabel": "Kegiatan Akademik Perkuliahan",
        "startDate": "2026-01-01",
        "endDate": "2026-01-31",
        "date": [
          "2026-01-01",
          "2026-01-31"
        ],
        "dateFormatted": "01 - 31 Januari 2026",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 12
      },
      {
        "id": "evt_2025_2026_perkuliahan_13",
        "title": "Pelaporan biodata dan histori mahasiswa; Mata kuliah dan Kurikulum; dan kelas perkuliahan (Check point 1)",
        "type": "tidak-libur",
        "category": "perkuliahan",
        "categoryLabel": "Kegiatan Akademik Perkuliahan",
        "startDate": "2025-10-01",
        "endDate": "2025-10-31",
        "date": [
          "2025-10-01",
          "2025-10-31"
        ],
        "dateFormatted": "01 - 31 Oktober 2025",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 13
      },
      {
        "id": "evt_2025_2026_perkuliahan_14",
        "title": "Pelaporan Nilai dan Kelulusan (Check point 2)",
        "type": "tidak-libur",
        "category": "perkuliahan",
        "categoryLabel": "Kegiatan Akademik Perkuliahan",
        "startDate": "2026-03-01",
        "endDate": "2026-03-31",
        "date": [
          "2026-03-01",
          "2026-03-31"
        ],
        "dateFormatted": "01 - 31 Maret 2026",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 14
      },
      {
        "id": "evt_2025_2026_mbkm_15",
        "title": "Konsilidasi Pelaksanaan MBKM Mitra",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2025-06-23",
        "endDate": "2025-06-28",
        "date": [
          "2025-06-23",
          "2025-06-28"
        ],
        "dateFormatted": "23 - 28 Juni 2025",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 15
      },
      {
        "id": "evt_2025_2026_mbkm_16",
        "title": "Penentuan Mitra",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2025-06-05",
        "endDate": "2025-06-30",
        "date": [
          "2025-06-05",
          "2025-06-30"
        ],
        "dateFormatted": "05 - 30 Juni 2025",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 16
      },
      {
        "id": "evt_2025_2026_mbkm_17",
        "title": "Pendaftaran Mahasiswa Mitra USU",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2025-09-01",
        "endDate": "2025-09-06",
        "date": [
          "2025-09-01",
          "2025-09-06"
        ],
        "dateFormatted": "01 - 06 September 2025",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 16
      },
      {
        "id": "evt_2025_2026_mbkm_18",
        "title": "Seleksi",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2025-07-07",
        "endDate": "2025-08-02",
        "date": [
          "2025-07-07",
          "2025-08-02"
        ],
        "dateFormatted": "07 Juli - 02 Agustus 2025",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 18
      },
      {
        "id": "evt_2025_2026_mbkm_19",
        "title": "Pengumuman Mitra",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2025-07-14",
        "endDate": "2025-08-09",
        "date": [
          "2025-07-14",
          "2025-08-09"
        ],
        "dateFormatted": "14 Juli - 09 Agustus 2025",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 19
      },
      {
        "id": "evt_2025_2026_mbkm_20",
        "title": "Perekrutan/Penentuan DPL",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2025-07-21",
        "endDate": "2025-08-16",
        "date": [
          "2025-07-21",
          "2025-08-16"
        ],
        "dateFormatted": "21 Juli - 16 Agustus 2025",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 20
      },
      {
        "id": "evt_2025_2026_mbkm_21",
        "title": "Penetapan SK Mahasiswa dan Dosen",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2025-08-04",
        "endDate": "2025-08-23",
        "date": [
          "2025-08-04",
          "2025-08-23"
        ],
        "dateFormatted": "04 - 23 Agustus 2025",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 21
      },
      {
        "id": "evt_2025_2026_mbkm_22",
        "title": "Pengisisan Mata Kuliah Rekognisi Mahasiswa Oleh Prodi",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2025-08-18",
        "endDate": "2025-08-23",
        "date": [
          "2025-08-18",
          "2025-08-23"
        ],
        "dateFormatted": "18 - 23 Agustus 2025",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 22
      },
      {
        "id": "evt_2025_2026_mbkm_23",
        "title": "Penentuan Tim Rekognisi Universitas/Fakultas dan Prodi",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2025-08-18",
        "endDate": "2025-08-29",
        "date": [
          "2025-08-18",
          "2025-08-29"
        ],
        "dateFormatted": "18 - 29 Agustus 2025",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 22
      },
      {
        "id": "evt_2025_2026_mbkm_24",
        "title": "Pelaksanaan Kegiatan MBKM",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2025-08-18",
        "endDate": "2025-12-05",
        "date": [
          "2025-08-18",
          "2025-12-05"
        ],
        "dateFormatted": "18 Agustus - 05 Desember 2025",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 24
      },
      {
        "id": "evt_2025_2026_mbkm_25",
        "title": "Monitoring",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2025-10-06",
        "endDate": "2025-10-11",
        "date": [
          "2025-10-06",
          "2025-10-11"
        ],
        "dateFormatted": "06 - 11 Oktober 2025",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 25
      },
      {
        "id": "evt_2025_2026_mbkm_26",
        "title": "Penilaian Mahasiswa oleh Mitra",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2025-12-08",
        "endDate": "2025-12-19",
        "date": [
          "2025-12-08",
          "2025-12-19"
        ],
        "dateFormatted": "08 - 19 Desember 2025",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 26
      },
      {
        "id": "evt_2025_2026_mbkm_27",
        "title": "Pengisian Nilai Mata Kuliah Rekognisi melalui Prodi dalam SIA Akademik",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2025-12-15",
        "endDate": "2025-12-26",
        "date": [
          "2025-12-15",
          "2025-12-26"
        ],
        "dateFormatted": "15 - 26 Desember 2025",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 27
      },
      {
        "id": "evt_2025_2026_mkwu_28",
        "title": "Pendaftaran Mata Kuliah dan Dosen Pengajar",
        "type": "tidak-libur",
        "category": "mkwu",
        "categoryLabel": "Mata Kuliah Wajib Umum",
        "startDate": "2025-07-01",
        "endDate": "2025-07-18",
        "date": [
          "2025-07-01",
          "2025-07-18"
        ],
        "dateFormatted": "01 - 18 Juli 2025",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 28
      },
      {
        "id": "evt_2025_2026_mkwu_29",
        "title": "Penetapan Daftar Mata Kuliah dan Dosen Pengajar",
        "type": "tidak-libur",
        "category": "mkwu",
        "categoryLabel": "Mata Kuliah Wajib Umum",
        "startDate": "2025-07-21",
        "endDate": "2025-07-25",
        "date": [
          "2025-07-21",
          "2025-07-25"
        ],
        "dateFormatted": "21 - 25 Juli 2025",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 29
      },
      {
        "id": "evt_2025_2026_evaluasi-masa-studi_30",
        "title": "Sosialisasi Evaluasi ke Fakultas",
        "type": "tidak-libur",
        "category": "evaluasi-masa-studi",
        "categoryLabel": "Evaluasi Masa Studi",
        "startDate": "2026-01-19",
        "endDate": "2026-01-19",
        "date": [
          "2026-01-19",
          "2026-01-19"
        ],
        "dateFormatted": "19 Januari 2026",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 30
      },
      {
        "id": "evt_2025_2026_evaluasi-masa-studi_31",
        "title": "Evaluasi Periode Ganjil di Fakultas",
        "type": "tidak-libur",
        "category": "evaluasi-masa-studi",
        "categoryLabel": "Evaluasi Masa Studi",
        "startDate": "2026-01-21",
        "endDate": "2026-01-23",
        "date": [
          "2026-01-21",
          "2026-01-23"
        ],
        "dateFormatted": "21 - 23 Januari 2026",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 31
      },
      {
        "id": "evt_2025_2026_evaluasi-masa-studi_32",
        "title": "Penyampaian Hasil Evaluasi Periode Ganjil Mahasiswa",
        "type": "tidak-libur",
        "category": "evaluasi-masa-studi",
        "categoryLabel": "Evaluasi Masa Studi",
        "startDate": "2026-01-27",
        "endDate": "2026-01-27",
        "date": [
          "2026-01-27",
          "2026-01-27"
        ],
        "dateFormatted": "27 Januari 2026",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 32
      },
      {
        "id": "evt_2025_2026_registrasi_33",
        "title": "Heregistrasi",
        "type": "tidak-libur",
        "category": "registrasi",
        "categoryLabel": "Registrasi Akademik",
        "startDate": "2026-01-12",
        "endDate": "2026-01-30",
        "date": [
          "2026-01-12",
          "2026-01-30"
        ],
        "dateFormatted": "12 - 30 Januari 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 33
      },
      {
        "id": "evt_2025_2026_registrasi_34",
        "title": "Pembayaran UKT",
        "type": "tidak-libur",
        "category": "registrasi",
        "categoryLabel": "Registrasi Akademik",
        "startDate": "2026-01-12",
        "endDate": "2026-01-30",
        "date": [
          "2026-01-12",
          "2026-01-30"
        ],
        "dateFormatted": "12 - 30 Januari 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 34
      },
      {
        "id": "evt_2025_2026_registrasi_35",
        "title": "Pengisian KRS",
        "type": "tidak-libur",
        "category": "registrasi",
        "categoryLabel": "Registrasi Akademik",
        "startDate": "2026-01-13",
        "endDate": "2026-01-31",
        "date": [
          "2026-01-13",
          "2026-01-31"
        ],
        "dateFormatted": "13 - 31 Januari 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 35
      },
      {
        "id": "evt_2025_2026_registrasi_36",
        "title": "Perbaikan KRS",
        "type": "tidak-libur",
        "category": "registrasi",
        "categoryLabel": "Registrasi Akademik",
        "startDate": "2026-02-09",
        "endDate": "2026-02-13",
        "date": [
          "2026-02-09",
          "2026-02-13"
        ],
        "dateFormatted": "09 - 13 Februari 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 36
      },
      {
        "id": "evt_2025_2026_registrasi_37",
        "title": "Batas Akhir Pengajuan Aktif Kuliah Kembali (AKK)",
        "type": "tidak-libur",
        "category": "registrasi",
        "categoryLabel": "Registrasi Akademik",
        "startDate": "2026-01-09",
        "endDate": "2026-01-09",
        "date": [
          "2026-01-09",
          "2026-01-09"
        ],
        "dateFormatted": "09 Januari 2026",
        "semester": "genap",
        "time": null,
        "description": "Fakultas",
        "link": null,
        "index": 37
      },
      {
        "id": "evt_2025_2026_registrasi_38",
        "title": "Batas Akhir Pengajuan Penundaan Kegiatan Akademik (PKA)",
        "type": "tidak-libur",
        "category": "registrasi",
        "categoryLabel": "Registrasi Akademik",
        "startDate": "2026-01-30",
        "endDate": "2026-01-30",
        "date": [
          "2026-01-30",
          "2026-01-30"
        ],
        "dateFormatted": "30 Januari 2026",
        "semester": "genap",
        "time": null,
        "description": "Biro Akademik",
        "link": null,
        "index": 38
      },
      {
        "id": "evt_2025_2026_perkuliahan_39",
        "title": "Perkuliahan dan Praktikum",
        "type": "tidak-libur",
        "category": "perkuliahan",
        "categoryLabel": "Kegiatan Akademik Perkuliahan",
        "startDate": "2026-02-02",
        "endDate": "2026-03-20",
        "date": [
          "2026-02-02",
          "2026-03-20"
        ],
        "dateFormatted": "02 Februari - 20 Maret 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 39
      },
      {
        "id": "evt_2025_2026_perkuliahan_40",
        "title": "Ujian Tengah Semester",
        "type": "tidak-libur",
        "category": "perkuliahan",
        "categoryLabel": "Kegiatan Akademik Perkuliahan",
        "startDate": "2026-03-30",
        "endDate": "2026-04-10",
        "date": [
          "2026-03-30",
          "2026-04-10"
        ],
        "dateFormatted": "30 Maret - 10 April 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 40
      },
      {
        "id": "evt_2025_2026_perkuliahan_41",
        "title": "Perkuliahan dan Praktikum",
        "type": "tidak-libur",
        "category": "perkuliahan",
        "categoryLabel": "Kegiatan Akademik Perkuliahan",
        "startDate": "2026-04-13",
        "endDate": "2026-05-29",
        "date": [
          "2026-04-13",
          "2026-05-29"
        ],
        "dateFormatted": "13 April - 29 Mei 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 41
      },
      {
        "id": "evt_2025_2026_perkuliahan_42",
        "title": "Ujian Akhir Semester",
        "type": "tidak-libur",
        "category": "perkuliahan",
        "categoryLabel": "Kegiatan Akademik Perkuliahan",
        "startDate": "2026-06-01",
        "endDate": "2026-06-12",
        "date": [
          "2026-06-01",
          "2026-06-12"
        ],
        "dateFormatted": "01 - 12 Juni 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 42
      },
      {
        "id": "evt_2025_2026_perkuliahan_43",
        "title": "Penilaian Ujian Akhir Semester",
        "type": "tidak-libur",
        "category": "perkuliahan",
        "categoryLabel": "Kegiatan Akademik Perkuliahan",
        "startDate": "2026-06-02",
        "endDate": "2026-06-17",
        "date": [
          "2026-06-02",
          "2026-06-17"
        ],
        "dateFormatted": "02 - 17 Juni 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 43
      },
      {
        "id": "evt_2025_2026_perkuliahan_44",
        "title": "Masa Akhir Studi",
        "type": "tidak-libur",
        "category": "perkuliahan",
        "categoryLabel": "Kegiatan Akademik Perkuliahan",
        "startDate": "2026-07-03",
        "endDate": "2026-07-03",
        "date": [
          "2026-07-03",
          "2026-07-03"
        ],
        "dateFormatted": "03 Juli 2026",
        "semester": "genap",
        "time": null,
        "description": "Tanggal Terakhir Pelaksanan Ujian Akhir Studi",
        "link": null,
        "index": 44
      },
      {
        "id": "evt_2025_2026_perkuliahan_45",
        "title": "Pengisian Data SIA",
        "type": "tidak-libur",
        "category": "perkuliahan",
        "categoryLabel": "Kegiatan Akademik Perkuliahan",
        "startDate": "2026-07-01",
        "endDate": "2026-07-31",
        "date": [
          "2026-07-01",
          "2026-07-31"
        ],
        "dateFormatted": "01 - 31 Juli 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 47
      },
      {
        "id": "evt_2025_2026_laporan-pangkalan-data_46",
        "title": "Pelaporan PINDAI 2026",
        "type": "tidak-libur",
        "category": "laporan-pangkalan-data",
        "categoryLabel": "Laporan Pangkalan Data Pendidikan Tinggi",
        "startDate": "2026-02-09",
        "endDate": "2026-02-13",
        "date": [
          "2026-02-09",
          "2026-02-13"
        ],
        "dateFormatted": "09 - 13 Februari 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 47
      },
      {
        "id": "evt_2025_2026_laporan-pangkalan-data_47",
        "title": "Pelaporan biodata dan histori mahasiswa; Mata kuliah dan Kurikulum; dan kelas perkuliahan (Check point 1)",
        "type": "tidak-libur",
        "category": "laporan-pangkalan-data",
        "categoryLabel": "Laporan Pangkalan Data Pendidikan Tinggi",
        "startDate": "2026-02-01",
        "endDate": "2026-02-28",
        "date": [
          "2026-02-01",
          "2026-02-28"
        ],
        "dateFormatted": "01 - 28 Februari 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 48
      },
      {
        "id": "evt_2025_2026_laporan-pangkalan-data_48",
        "title": "Pelaporan Nilai dan Kelulusan (Check point 2)",
        "type": "tidak-libur",
        "category": "laporan-pangkalan-data",
        "categoryLabel": "Laporan Pangkalan Data Pendidikan Tinggi",
        "startDate": "2026-09-01",
        "endDate": "2026-09-30",
        "date": [
          "2026-09-01",
          "2026-09-30"
        ],
        "dateFormatted": "01 - 30 September 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 49
      },
      {
        "id": "evt_2025_2026_semester-antara_49",
        "title": "Pengumuman dan Penawaran Mata Kuliah di Fakultas",
        "type": "tidak-libur",
        "category": "semester-antara",
        "categoryLabel": "Semester Antara",
        "startDate": "2026-06-15",
        "endDate": "2026-06-16",
        "date": [
          "2026-06-15",
          "2026-06-16"
        ],
        "dateFormatted": "15 - 16 Juni 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 50
      },
      {
        "id": "evt_2025_2026_semester-antara_50",
        "title": "Pengisian KRS",
        "type": "tidak-libur",
        "category": "semester-antara",
        "categoryLabel": "Semester Antara",
        "startDate": "2026-06-15",
        "endDate": "2026-06-16",
        "date": [
          "2026-06-15",
          "2026-06-16"
        ],
        "dateFormatted": "15 - 16 Juni 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 51
      },
      {
        "id": "evt_2025_2026_semester-antara_51",
        "title": "Verifikasi Kuota Mata Kuliah oleh PSI",
        "type": "tidak-libur",
        "category": "semester-antara",
        "categoryLabel": "Semester Antara",
        "startDate": "2026-06-17",
        "endDate": "2026-06-19",
        "date": [
          "2026-06-17",
          "2026-06-19"
        ],
        "dateFormatted": "17 - 19 Juni 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 52
      },
      {
        "id": "evt_2025_2026_semester-antara_52",
        "title": "Verifikasi Kuota Mata Kuliah oleh Fakultas",
        "type": "tidak-libur",
        "category": "semester-antara",
        "categoryLabel": "Semester Antara",
        "startDate": "2026-06-20",
        "endDate": "2026-06-22",
        "date": [
          "2026-06-20",
          "2026-06-22"
        ],
        "dateFormatted": "20 - 22 Juni 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 53
      },
      {
        "id": "evt_2025_2026_semester-antara_53",
        "title": "Pembayaran UKT Semester Antara",
        "type": "tidak-libur",
        "category": "semester-antara",
        "categoryLabel": "Semester Antara",
        "startDate": "2026-06-20",
        "endDate": "2026-06-24",
        "date": [
          "2026-06-20",
          "2026-06-24"
        ],
        "dateFormatted": "20 - 24 Juni 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 54
      },
      {
        "id": "evt_2025_2026_semester-antara_54",
        "title": "Perkuliahan",
        "type": "tidak-libur",
        "category": "semester-antara",
        "categoryLabel": "Semester Antara",
        "startDate": "2026-06-25",
        "endDate": "2026-07-24",
        "date": [
          "2026-06-25",
          "2026-07-24"
        ],
        "dateFormatted": "25 Juni - 24 Juli 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 55
      },
      {
        "id": "evt_2025_2026_semester-antara_55",
        "title": "Ujian Tengah Semester (UTS)",
        "type": "tidak-libur",
        "category": "semester-antara",
        "categoryLabel": "Semester Antara",
        "startDate": "2026-07-08",
        "endDate": "2026-07-10",
        "date": [
          "2026-07-08",
          "2026-07-10"
        ],
        "dateFormatted": "08 - 10 Juli 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 56
      },
      {
        "id": "evt_2025_2026_semester-antara_56",
        "title": "Ujian Akhir Semester (UAS)",
        "type": "tidak-libur",
        "category": "semester-antara",
        "categoryLabel": "Semester Antara",
        "startDate": "2026-07-27",
        "endDate": "2026-07-29",
        "date": [
          "2026-07-27",
          "2026-07-29"
        ],
        "dateFormatted": "27 - 29 Juli 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 57
      },
      {
        "id": "evt_2025_2026_semester-antara_57",
        "title": "Penilaian Ujian Akhir",
        "type": "tidak-libur",
        "category": "semester-antara",
        "categoryLabel": "Semester Antara",
        "startDate": "2026-07-28",
        "endDate": "2026-07-31",
        "date": [
          "2026-07-28",
          "2026-07-31"
        ],
        "dateFormatted": "28 - 31 Juli 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 58
      },
      {
        "id": "evt_2025_2026_semester-antara_58",
        "title": "Pengisian Data SIA",
        "type": "tidak-libur",
        "category": "semester-antara",
        "categoryLabel": "Semester Antara",
        "startDate": "2026-08-01",
        "endDate": "2026-08-31",
        "date": [
          "2026-08-01",
          "2026-08-31"
        ],
        "dateFormatted": "01 - 31 Agustus 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 59
      },
      {
        "id": "evt_2025_2026_semester-antara_59",
        "title": "Pelaporan (Check point)",
        "type": "tidak-libur",
        "category": "semester-antara",
        "categoryLabel": "Semester Antara",
        "startDate": "2026-09-01",
        "endDate": "2026-09-30",
        "date": [
          "2026-09-01",
          "2026-09-30"
        ],
        "dateFormatted": "01 - 30 September 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 60
      },
      {
        "id": "evt_2025_2026_mbkm_60",
        "title": "Konsilidasi Pelaksanaan MBKM Mitra",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2025-12-01",
        "endDate": "2025-12-05",
        "date": [
          "2025-12-01",
          "2025-12-05"
        ],
        "dateFormatted": "01 - 05 Desember 2025",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 61
      },
      {
        "id": "evt_2025_2026_mbkm_61",
        "title": "Penentuan Mitra",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2025-12-15",
        "endDate": "2025-12-19",
        "date": [
          "2025-12-15",
          "2025-12-19"
        ],
        "dateFormatted": "15 - 19 Desember 2025",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 62
      },
      {
        "id": "evt_2025_2026_mbkm_62",
        "title": "Pendaftaran Mahasiswa Mitra USU",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2025-12-22",
        "endDate": "2026-01-26",
        "date": [
          "2025-12-22",
          "2026-01-26"
        ],
        "dateFormatted": "22 Desember 2025 - 26 Januari 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 63
      },
      {
        "id": "evt_2025_2026_mbkm_63",
        "title": "Seleksi",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2025-12-29",
        "endDate": "2026-01-26",
        "date": [
          "2025-12-29",
          "2026-01-26"
        ],
        "dateFormatted": "29 Desember 2025 - 26 Januari 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 64
      },
      {
        "id": "evt_2025_2026_mbkm_64",
        "title": "Pengumuman Mitra",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2026-01-05",
        "endDate": "2026-01-30",
        "date": [
          "2026-01-05",
          "2026-01-30"
        ],
        "dateFormatted": "05 - 30 Januari 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 65
      },
      {
        "id": "evt_2025_2026_mbkm_65",
        "title": "Perekrutan/Penentuan DPL",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2026-02-02",
        "endDate": "2026-02-13",
        "date": [
          "2026-02-02",
          "2026-02-13"
        ],
        "dateFormatted": "02 - 13 Februari 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 66
      },
      {
        "id": "evt_2025_2026_mbkm_66",
        "title": "Penetapan SK Mahasiswa dan Dosen",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2026-02-09",
        "endDate": "2026-02-13",
        "date": [
          "2026-02-09",
          "2026-02-13"
        ],
        "dateFormatted": "09 - 13 Februari 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 67
      },
      {
        "id": "evt_2025_2026_mbkm_67",
        "title": "Pengisisan Mata Kuliah Rekognisi Mahasiswa Oleh Prodi",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2026-02-13",
        "endDate": "2026-03-30",
        "date": [
          "2026-02-13",
          "2026-03-30"
        ],
        "dateFormatted": "13 Februari - 30 Maret 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 68
      },
      {
        "id": "evt_2025_2026_mbkm_68",
        "title": "Penentuan Tim Rekognisi Universitas/Fakultas dan Prodi",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2026-02-16",
        "endDate": "2026-02-27",
        "date": [
          "2026-02-16",
          "2026-02-27"
        ],
        "dateFormatted": "16 - 27 Februari 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 69
      },
      {
        "id": "evt_2025_2026_mbkm_69",
        "title": "Pelaksanaan Kegiatan MBKM",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2026-02-02",
        "endDate": "2026-05-23",
        "date": [
          "2026-02-02",
          "2026-05-23"
        ],
        "dateFormatted": "02 Februari - 23 Mei 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 70
      },
      {
        "id": "evt_2025_2026_mbkm_70",
        "title": "Monitoring",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2026-03-23",
        "endDate": "2026-03-27",
        "date": [
          "2026-03-23",
          "2026-03-27"
        ],
        "dateFormatted": "23 - 27 Maret 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 71
      },
      {
        "id": "evt_2025_2026_mbkm_71",
        "title": "Penilaian Mahasiswa oleh Mitra",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2026-05-25",
        "endDate": "2026-06-06",
        "date": [
          "2026-05-25",
          "2026-06-06"
        ],
        "dateFormatted": "25 Mei - 06 Juni 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 72
      },
      {
        "id": "evt_2025_2026_mbkm_72",
        "title": "Pengisian Nilai Mata Kuliah Rekognisi melalui Prodi dalam SIA Akademik",
        "type": "tidak-libur",
        "category": "mbkm",
        "categoryLabel": "PLPS (Praktik Lapangan Persekolahan / MBKM)",
        "startDate": "2026-06-01",
        "endDate": "2026-06-19",
        "date": [
          "2026-06-01",
          "2026-06-19"
        ],
        "dateFormatted": "01 - 19 Juni 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 73
      },
      {
        "id": "evt_2025_2026_mkwu_73",
        "title": "Pendaftaran Mata Kuliah dan Dosen Pengajar",
        "type": "tidak-libur",
        "category": "mkwu",
        "categoryLabel": "Mata Kuliah Wajib Umum",
        "startDate": "2025-12-08",
        "endDate": "2025-12-26",
        "date": [
          "2025-12-08",
          "2025-12-26"
        ],
        "dateFormatted": "08 - 26 Desember 2025",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 74
      },
      {
        "id": "evt_2025_2026_evaluasi-masa-studi_74",
        "title": "Sosialisasi Evaluasi ke Fakultas",
        "type": "tidak-libur",
        "category": "evaluasi-masa-studi",
        "categoryLabel": "Evaluasi Masa Studi",
        "startDate": "2026-06-29",
        "endDate": "2026-06-29",
        "date": [
          "2026-06-29",
          "2026-06-29"
        ],
        "dateFormatted": "29 Juni 2026",
        "semester": "genap",
        "time": null,
        "description": "Pengumuman dan surat permintaan",
        "link": null,
        "index": 75
      },
      {
        "id": "evt_2025_2026_evaluasi-masa-studi_75",
        "title": "Evaluasi Periode Genap di Fakultas",
        "type": "tidak-libur",
        "category": "evaluasi-masa-studi",
        "categoryLabel": "Evaluasi Masa Studi",
        "startDate": "2026-07-01",
        "endDate": "2026-07-02",
        "date": [
          "2026-07-01",
          "2026-07-02"
        ],
        "dateFormatted": "01 - 02 Juli 2026",
        "semester": "genap",
        "time": null,
        "description": "Evaluasi yang dilaksananan adalah evaluasi semester genap dan evaluasi akhir masa studi seluruh mahasiswa",
        "link": null,
        "index": 76
      },
      {
        "id": "evt_2025_2026_evaluasi-masa-studi_76",
        "title": "Penyampaian Hasil Evaluasi Periode Genap Mahasiswa",
        "type": "tidak-libur",
        "category": "evaluasi-masa-studi",
        "categoryLabel": "Evaluasi Masa Studi",
        "startDate": "2026-07-07",
        "endDate": "2026-07-07",
        "date": [
          "2026-07-07",
          "2026-07-07"
        ],
        "dateFormatted": "07 Juli 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 77
      },
      {
        "id": "evt_2025_2026_evaluasi-masa-studi_77",
        "title": "Penerbitan SK Rektor Tentang Hasil Evaluasi Periode Genap Akhir Studi",
        "type": "tidak-libur",
        "category": "evaluasi-masa-studi",
        "categoryLabel": "Evaluasi Masa Studi",
        "startDate": "2026-07-10",
        "endDate": "2026-07-10",
        "date": [
          "2026-07-10",
          "2026-07-10"
        ],
        "dateFormatted": "10 Juli 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 78
      },
      {
        "id": "evt_2025_2026_dies-wisuda_78",
        "title": "Dies Natalis",
        "type": "tidak-libur",
        "category": "dies-wisuda",
        "categoryLabel": "Dies Natalis dan Wisuda",
        "startDate": "2025-08-20",
        "endDate": "2025-08-20",
        "date": [
          "2025-08-20",
          "2025-08-20"
        ],
        "dateFormatted": "20 Agustus 2025",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 79
      },
      {
        "id": "evt_2025_2026_libur_79",
        "title": "Tahun Baru Islam",
        "type": "libur",
        "category": "libur",
        "categoryLabel": "Hari Libur Nasional & Cuti Bersama",
        "startDate": "2025-06-27",
        "endDate": "2025-06-27",
        "date": [
          "2025-06-27",
          "2025-06-27"
        ],
        "dateFormatted": "27 Juni 2025",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 80
      },
      {
        "id": "evt_2025_2026_libur_80",
        "title": "Hari Kemerdekaan Republik Indonesia",
        "type": "libur",
        "category": "libur",
        "categoryLabel": "Hari Libur Nasional & Cuti Bersama",
        "startDate": "2025-08-17",
        "endDate": "2025-08-17",
        "date": [
          "2025-08-17",
          "2025-08-17"
        ],
        "dateFormatted": "17 Agustus 2025",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 81
      },
      {
        "id": "evt_2025_2026_libur_81",
        "title": "Maulid Nabi Muhammad",
        "type": "libur",
        "category": "libur",
        "categoryLabel": "Hari Libur Nasional & Cuti Bersama",
        "startDate": "2025-09-05",
        "endDate": "2025-09-05",
        "date": [
          "2025-09-05",
          "2025-09-05"
        ],
        "dateFormatted": "05 September 2025",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 82
      },
      {
        "id": "evt_2025_2026_libur_82",
        "title": "Natal dan Tahun Baru",
        "type": "libur",
        "category": "libur",
        "categoryLabel": "Hari Libur Nasional & Cuti Bersama",
        "startDate": "2025-12-25",
        "endDate": "2025-12-26",
        "date": [
          "2025-12-25",
          "2025-12-26"
        ],
        "dateFormatted": "25 - 26 Desember 2025",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 83
      },
      {
        "id": "evt_2025_2026_libur_83",
        "title": "Cuti Bersama Natal dan Tahun Baru",
        "type": "cuti-bersama",
        "category": "libur",
        "categoryLabel": "Hari Libur Nasional & Cuti Bersama",
        "startDate": "2025-12-25",
        "endDate": "2025-12-31",
        "date": [
          "2025-12-25",
          "2025-12-31"
        ],
        "dateFormatted": "25 - 31 Desember 2025",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 84
      },
      {
        "id": "evt_2025_2026_libur_84",
        "title": "Tahun Baru Masehi",
        "type": "libur",
        "category": "libur",
        "categoryLabel": "Hari Libur Nasional & Cuti Bersama",
        "startDate": "2026-01-01",
        "endDate": "2026-01-01",
        "date": [
          "2026-01-01",
          "2026-01-01"
        ],
        "dateFormatted": "01 Januari 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 85
      },
      {
        "id": "evt_2025_2026_libur_85",
        "title": "Isra’ Mi’raj Nabi Muhammad",
        "type": "libur",
        "category": "libur",
        "categoryLabel": "Hari Libur Nasional & Cuti Bersama",
        "startDate": "2026-01-16",
        "endDate": "2026-01-16",
        "date": [
          "2026-01-16",
          "2026-01-16"
        ],
        "dateFormatted": "16 Januari 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 86
      },
      {
        "id": "evt_2025_2026_libur_86",
        "title": "Tahun Baru Imlek",
        "type": "libur",
        "category": "libur",
        "categoryLabel": "Hari Libur Nasional & Cuti Bersama",
        "startDate": "2026-02-17",
        "endDate": "2026-02-17",
        "date": [
          "2026-02-17",
          "2026-02-17"
        ],
        "dateFormatted": "17 Februari 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 87
      },
      {
        "id": "evt_2025_2026_libur_87",
        "title": "Hari Suci Nyepi Tahun Baru Saka",
        "type": "libur",
        "category": "libur",
        "categoryLabel": "Hari Libur Nasional & Cuti Bersama",
        "startDate": "2026-03-19",
        "endDate": "2026-03-19",
        "date": [
          "2026-03-19",
          "2026-03-19"
        ],
        "dateFormatted": "19 Maret 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 88
      },
      {
        "id": "evt_2025_2026_libur_88",
        "title": "Hari Raya Idul Fitri tahun 2026",
        "type": "libur",
        "category": "libur",
        "categoryLabel": "Hari Libur Nasional & Cuti Bersama",
        "startDate": "2026-03-20",
        "endDate": "2026-03-20",
        "date": [
          "2026-03-20",
          "2026-03-20"
        ],
        "dateFormatted": "20 Maret 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 89
      },
      {
        "id": "evt_2025_2026_libur_89",
        "title": "Cuti Bersama Hari Raya Idul Fitri tahun 2026",
        "type": "cuti-bersama",
        "category": "libur",
        "categoryLabel": "Hari Libur Nasional & Cuti Bersama",
        "startDate": "2026-03-21",
        "endDate": "2026-03-27",
        "date": [
          "2026-03-21",
          "2026-03-27"
        ],
        "dateFormatted": "21 - 27 Maret 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 90
      },
      {
        "id": "evt_2025_2026_libur_90",
        "title": "Jum’at Agung",
        "type": "libur",
        "category": "libur",
        "categoryLabel": "Hari Libur Nasional & Cuti Bersama",
        "startDate": "2026-04-03",
        "endDate": "2026-04-03",
        "date": [
          "2026-04-03",
          "2026-04-03"
        ],
        "dateFormatted": "03 April 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 91
      },
      {
        "id": "evt_2025_2026_libur_91",
        "title": "Hari Buruh",
        "type": "libur",
        "category": "libur",
        "categoryLabel": "Hari Libur Nasional & Cuti Bersama",
        "startDate": "2026-05-01",
        "endDate": "2026-05-01",
        "date": [
          "2026-05-01",
          "2026-05-01"
        ],
        "dateFormatted": "01 Mei 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 93
      },
      {
        "id": "evt_2025_2026_libur_92",
        "title": "Kenaikan Isa Almasih",
        "type": "libur",
        "category": "libur",
        "categoryLabel": "Hari Libur Nasional & Cuti Bersama",
        "startDate": "2026-05-14",
        "endDate": "2026-05-14",
        "date": [
          "2026-05-14",
          "2026-05-14"
        ],
        "dateFormatted": "14 Mei 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 93
      },
      {
        "id": "evt_2025_2026_libur_93",
        "title": "Hari Raya Idul Adha",
        "type": "libur",
        "category": "libur",
        "categoryLabel": "Hari Libur Nasional & Cuti Bersama",
        "startDate": "2026-05-27",
        "endDate": "2026-05-27",
        "date": [
          "2026-05-27",
          "2026-05-27"
        ],
        "dateFormatted": "27 Mei 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 94
      },
      {
        "id": "evt_2025_2026_libur_94",
        "title": "Hari Raya Waisak",
        "type": "libur",
        "category": "libur",
        "categoryLabel": "Hari Libur Nasional & Cuti Bersama",
        "startDate": "2026-05-31",
        "endDate": "2026-05-31",
        "date": [
          "2026-05-31",
          "2026-05-31"
        ],
        "dateFormatted": "31 Mei 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 94
      },
      {
        "id": "evt_2025_2026_libur_95",
        "title": "Hari Lahir Pancasila",
        "type": "libur",
        "category": "libur",
        "categoryLabel": "Hari Libur Nasional & Cuti Bersama",
        "startDate": "2026-06-01",
        "endDate": "2026-06-01",
        "date": [
          "2026-06-01",
          "2026-06-01"
        ],
        "dateFormatted": "01 Juni 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 95
      },
      {
        "id": "evt_2025_2026_libur_96",
        "title": "Tahun Baru Islam",
        "type": "libur",
        "category": "libur",
        "categoryLabel": "Hari Libur Nasional & Cuti Bersama",
        "startDate": "2026-06-17",
        "endDate": "2026-06-17",
        "date": [
          "2026-06-17",
          "2026-06-17"
        ],
        "dateFormatted": "17 Juni 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 97
      },
      {
        "id": "evt_2025_2026_libur_97",
        "title": "Libur Semester Genap T.A 2025/2026",
        "type": "tidak-libur",
        "category": "libur",
        "categoryLabel": "Hari Libur Nasional & Cuti Bersama",
        "startDate": "2026-06-15",
        "endDate": "2026-07-31",
        "date": [
          "2026-06-15",
          "2026-07-31"
        ],
        "dateFormatted": "15 Juni - 31 Juli 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 119
      },
      {
        "id": "evt_2025_2026_evaluasi-masa-studi_98",
        "title": "Penerbitan SK Rektor Tentang Hasil Evaluasi Periode Ganjil Akhir Studi",
        "type": "tidak-libur",
        "category": "evaluasi-masa-studi",
        "categoryLabel": "Evaluasi Masa Studi",
        "startDate": "2026-01-31",
        "endDate": "2026-01-31",
        "date": [
          "2026-01-31",
          "2026-01-31"
        ],
        "dateFormatted": "31 Januari 2026",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 100
      },
      {
        "id": "evt_2025_2026_dies-wisuda_99",
        "title": "Dies Natalis",
        "type": "tidak-libur",
        "category": "dies-wisuda",
        "categoryLabel": "Dies Natalis dan Wisuda",
        "startDate": "2025-08-20",
        "endDate": "2025-08-20",
        "date": [
          "2025-08-20",
          "2025-08-20"
        ],
        "dateFormatted": "20 Agustus 2025",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 101
      },
      {
        "id": "evt_2025_2026_dies-wisuda_100",
        "title": "Pendaftaran Wisuda Periode I",
        "type": "tidak-libur",
        "category": "dies-wisuda",
        "categoryLabel": "Dies Natalis dan Wisuda",
        "startDate": "2025-10-23",
        "endDate": "2025-10-23",
        "date": [
          "2025-10-23",
          "2025-10-23"
        ],
        "dateFormatted": "23 Oktober 2025",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 102
      },
      {
        "id": "evt_2025_2026_dies-wisuda_101",
        "title": "Penyerahan Berkas Wisuda Periode I",
        "type": "tidak-libur",
        "category": "dies-wisuda",
        "categoryLabel": "Dies Natalis dan Wisuda",
        "startDate": "2025-10-28",
        "endDate": "2025-10-28",
        "date": [
          "2025-10-28",
          "2025-10-28"
        ],
        "dateFormatted": "28 Oktober 2025",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 103
      },
      {
        "id": "evt_2025_2026_dies-wisuda_102",
        "title": "Wisuda Periode I",
        "type": "tidak-libur",
        "category": "dies-wisuda",
        "categoryLabel": "Dies Natalis dan Wisuda",
        "startDate": "2025-11-25",
        "endDate": "2025-11-26",
        "date": [
          "2025-11-25",
          "2025-11-26"
        ],
        "dateFormatted": "25 - 26 November 2025",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 104
      },
      {
        "id": "evt_2025_2026_dies-wisuda_103",
        "title": "Pendaftaran Wisuda Periode II",
        "type": "tidak-libur",
        "category": "dies-wisuda",
        "categoryLabel": "Dies Natalis dan Wisuda",
        "startDate": "2026-01-06",
        "endDate": "2026-01-06",
        "date": [
          "2026-01-06",
          "2026-01-06"
        ],
        "dateFormatted": "06 Januari 2026",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 105
      },
      {
        "id": "evt_2025_2026_dies-wisuda_104",
        "title": "Penyerahan Berkas Wisuda Periode II",
        "type": "tidak-libur",
        "category": "dies-wisuda",
        "categoryLabel": "Dies Natalis dan Wisuda",
        "startDate": "2026-01-09",
        "endDate": "2026-01-09",
        "date": [
          "2026-01-09",
          "2026-01-09"
        ],
        "dateFormatted": "09 Januari 2026",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 106
      },
      {
        "id": "evt_2025_2026_dies-wisuda_105",
        "title": "Wisuda Periode II",
        "type": "tidak-libur",
        "category": "dies-wisuda",
        "categoryLabel": "Dies Natalis dan Wisuda",
        "startDate": "2026-02-10",
        "endDate": "2026-02-11",
        "date": [
          "2026-02-10",
          "2026-02-11"
        ],
        "dateFormatted": "10 - 11 Februari 2026",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 107
      },
      {
        "id": "evt_2025_2026_mkwu_106",
        "title": "Pengumuman Jadwal Perkuliahan",
        "type": "tidak-libur",
        "category": "mkwu",
        "categoryLabel": "Mata Kuliah Wajib Umum",
        "startDate": "2025-07-31",
        "endDate": "2025-07-31",
        "date": [
          "2025-07-31",
          "2025-07-31"
        ],
        "dateFormatted": "31 Juli 2025",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 108
      },
      {
        "id": "evt_2025_2026_mkwu_107",
        "title": "Pendaftaran Peserta MKWU",
        "type": "tidak-libur",
        "category": "mkwu",
        "categoryLabel": "Mata Kuliah Wajib Umum",
        "startDate": "2025-08-02",
        "endDate": "2025-08-17",
        "date": [
          "2025-08-02",
          "2025-08-17"
        ],
        "dateFormatted": "02 - 17 Agustus 2025",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 109
      },
      {
        "id": "evt_2025_2026_mkwu_108",
        "title": "Penetapan SK Mengajar",
        "type": "tidak-libur",
        "category": "mkwu",
        "categoryLabel": "Mata Kuliah Wajib Umum",
        "startDate": "2025-08-22",
        "endDate": "2025-08-22",
        "date": [
          "2025-08-22",
          "2025-08-22"
        ],
        "dateFormatted": "22 Agustus 2025",
        "semester": "ganjil",
        "time": null,
        "description": "",
        "link": null,
        "index": 110
      },
      {
        "id": "evt_2025_2026_mkwu_109",
        "title": "Penetapan Daftar Mata Kuliah dan Dosen Pengajar",
        "type": "tidak-libur",
        "category": "mkwu",
        "categoryLabel": "Mata Kuliah Wajib Umum",
        "startDate": "2025-12-29",
        "endDate": "2026-01-02",
        "date": [
          "2025-12-29",
          "2026-01-02"
        ],
        "dateFormatted": "29 Desember 2025 - 02 Januari 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 110
      },
      {
        "id": "evt_2025_2026_mkwu_110",
        "title": "Pengumuman Jadwal Perkuliahan",
        "type": "tidak-libur",
        "category": "mkwu",
        "categoryLabel": "Mata Kuliah Wajib Umum",
        "startDate": "2026-01-09",
        "endDate": "2026-01-09",
        "date": [
          "2026-01-09",
          "2026-01-09"
        ],
        "dateFormatted": "09 Januari 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 111
      },
      {
        "id": "evt_2025_2026_mkwu_111",
        "title": "Pendaftaran Peserta MKWU",
        "type": "tidak-libur",
        "category": "mkwu",
        "categoryLabel": "Mata Kuliah Wajib Umum",
        "startDate": "2026-01-13",
        "endDate": "2026-01-31",
        "date": [
          "2026-01-13",
          "2026-01-31"
        ],
        "dateFormatted": "13 - 31 Januari 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 112
      },
      {
        "id": "evt_2025_2026_mkwu_112",
        "title": "Penetapan SK Mengajar",
        "type": "tidak-libur",
        "category": "mkwu",
        "categoryLabel": "Mata Kuliah Wajib Umum",
        "startDate": "2026-02-06",
        "endDate": "2026-02-06",
        "date": [
          "2026-02-06",
          "2026-02-06"
        ],
        "dateFormatted": "06 Februari 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 113
      },
      {
        "id": "evt_2025_2026_dies-wisuda_113",
        "title": "Pendaftaran Wisuda Periode III",
        "type": "tidak-libur",
        "category": "dies-wisuda",
        "categoryLabel": "Dies Natalis dan Wisuda",
        "startDate": "2026-04-07",
        "endDate": "2026-04-07",
        "date": [
          "2026-04-07",
          "2026-04-07"
        ],
        "dateFormatted": "07 April 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 114
      },
      {
        "id": "evt_2025_2026_dies-wisuda_114",
        "title": "Penyerahan Berkas Wisuda Periode III",
        "type": "tidak-libur",
        "category": "dies-wisuda",
        "categoryLabel": "Dies Natalis dan Wisuda",
        "startDate": "2026-04-10",
        "endDate": "2026-04-10",
        "date": [
          "2026-04-10",
          "2026-04-10"
        ],
        "dateFormatted": "10 April 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 115
      },
      {
        "id": "evt_2025_2026_dies-wisuda_115",
        "title": "Wisuda Periode III",
        "type": "tidak-libur",
        "category": "dies-wisuda",
        "categoryLabel": "Dies Natalis dan Wisuda",
        "startDate": "2026-05-07",
        "endDate": "2026-05-08",
        "date": [
          "2026-05-07",
          "2026-05-08"
        ],
        "dateFormatted": "07 - 08 Mei 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 116
      },
      {
        "id": "evt_2025_2026_dies-wisuda_116",
        "title": "Pendaftaran Wisuda Periode IV",
        "type": "tidak-libur",
        "category": "dies-wisuda",
        "categoryLabel": "Dies Natalis dan Wisuda",
        "startDate": "2026-07-24",
        "endDate": "2026-07-24",
        "date": [
          "2026-07-24",
          "2026-07-24"
        ],
        "dateFormatted": "24 Juli 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 117
      },
      {
        "id": "evt_2025_2026_dies-wisuda_117",
        "title": "Penyerahan Berkas Wisuda Periode IV",
        "type": "tidak-libur",
        "category": "dies-wisuda",
        "categoryLabel": "Dies Natalis dan Wisuda",
        "startDate": "2026-07-29",
        "endDate": "2026-07-29",
        "date": [
          "2026-07-29",
          "2026-07-29"
        ],
        "dateFormatted": "29 Juli 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 118
      },
      {
        "id": "evt_2025_2026_dies-wisuda_118",
        "title": "Wisuda Periode IV",
        "type": "tidak-libur",
        "category": "dies-wisuda",
        "categoryLabel": "Dies Natalis dan Wisuda",
        "startDate": "2026-08-26",
        "endDate": "2026-08-27",
        "date": [
          "2026-08-26",
          "2026-08-27"
        ],
        "dateFormatted": "26 - 27 Agustus 2026",
        "semester": "genap",
        "time": null,
        "description": "",
        "link": null,
        "index": 120
      }
    ],
    "totalEvents": 119,
    "lastSyncedAt": "2026-11-19T03:56:22.424Z",
    "sourceApi": "https://konten.usu.ac.id/api/post-usu?lang=id&path=%2Fid%2Fpendidikan%2Fkalender-akademik&site=USU&page_template=academic-calendar",
    "sourceWeb": "https://www.usu.ac.id/id/pendidikan/kalender-akademik"
  }
];
