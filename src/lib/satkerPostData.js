// Helper Fetcher dan Normalizer API Publikasi Satker Universitas Sumatera Utara
// Mendukung Fakultas Vokasi (FV), DITMAWALUMNI (DITMAWALUM), DITPLM (DIRPLM), DIRPP (DIRPP), dan USU Pusat

export const SATKER_ENDPOINTS = {
  // 1. Fakultas Vokasi USU (vokasi.usu.ac.id)
  FV_AGENDA: 'https://vokasi.usu.ac.id/api/post?site=FV&lang=id&category=agenda',
  FV_PENGUMUMAN: 'https://vokasi.usu.ac.id/api/post?site=FV&lang=id&category=pengumuman',
  FV_KEMAHASISWAAN: 'https://vokasi.usu.ac.id/api/post?site=FV&lang=id&category=kemahasiswaan',
  FV_BERITA: 'https://vokasi.usu.ac.id/api/post?site=FV&lang=id&category=berita',

  // 2. DITMAWALUMNI USU (ditmawalumni.usu.ac.id - site=DITMAWALUM)
  DITMAWA_BEASISWA: 'https://ditmawalumni.usu.ac.id/api/post?site=DITMAWALUM&lang=id&category=beasiswa',
  DITMAWA_PRESTASI: 'https://ditmawalumni.usu.ac.id/api/post?site=DITMAWALUM&lang=id&category=prestasi',
  DITMAWA_AGENDA: 'https://ditmawalumni.usu.ac.id/api/post?site=DITMAWALUM&lang=id&category=agenda',

  // 3. DITPLM USU (ditplm.usu.ac.id - site=DIRPLM)
  DIRPLM_BEASISWA: 'https://ditplm.usu.ac.id/api/post?site=DIRPLM&lang=id&category=beasiswa',
  DIRPLM_PENGUMUMAN: 'https://ditplm.usu.ac.id/api/post?site=DIRPLM&lang=id&category=pengumuman',

  // 4. DIRPP USU (dirpp.usu.ac.id - site=DIRPP)
  DIRPP_PENGUMUMAN: 'https://dirpp.usu.ac.id/api/post?site=DIRPP&lang=id&category=pengumuman',
  DIRPP_BERITA: 'https://dirpp.usu.ac.id/api/post?site=DIRPP&lang=id&category=berita',
};

const MONTH_NAMES_ID = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

export function formatIndoDate(dateInput) {
  if (!dateInput) return '';
  try {
    const d = new Date(dateInput);
    if (isNaN(d.getTime())) {
      const match = String(dateInput).match(/^(\d{4})-(\d{2})-(\d{2})/);
      if (match) {
        const [, year, month, day] = match;
        return `${parseInt(day, 10)} ${MONTH_NAMES_ID[parseInt(month, 10) - 1]} ${year}`;
      }
      return String(dateInput);
    }
    const day = d.getDate();
    const month = MONTH_NAMES_ID[d.getMonth()];
    const year = d.getFullYear();
    return `${day} ${month} ${year}`;
  } catch {
    return String(dateInput);
  }
}

/**
 * Normalisasi item post dari CMS USU ke bentuk baku UI
 */
export function normalizeSatkerPost(item, defaultSource = 'Fakultas Vokasi USU', defaultCategory = 'Agenda') {
  if (!item) return null;

  // Tanggal
  const rawDate = item.published_at || item.created_at || '';
  const dateFormatted = formatIndoDate(rawDate);

  // Thumbnail cover WebP
  let thumbnail = item.thumbnail_url || item.thumbnail || '';
  if (thumbnail && thumbnail.startsWith('/')) {
    thumbnail = `https://konten.usu.ac.id${thumbnail}`;
  }

  // Ringkasan & Konten HTML
  let excerpt = item.excerpt || item.short_content || '';
  let contentHtml = '';

  if (typeof item.content === 'object' && item.content !== null) {
    contentHtml = item.content.description || '';
    if (!excerpt && contentHtml) {
      excerpt = contentHtml.replace(/<[^>]*>/g, '').trim();
    }
  } else if (typeof item.content === 'string') {
    contentHtml = item.content;
    if (!excerpt && contentHtml) {
      excerpt = contentHtml.replace(/<[^>]*>/g, '').trim();
    }
  }

  if (excerpt.length > 175) {
    excerpt = excerpt.substring(0, 175).trim() + '...';
  }

  // Kategori label
  let categoryLabel = defaultCategory;
  if (Array.isArray(item.categories) && item.categories.length > 0) {
    categoryLabel = item.categories[0].name || item.categories[0].slug || defaultCategory;
  }

  // Penulis / Satker Sumber
  const writer = item.writer?.name || '';
  let sourceName = item.unit?.name || defaultSource;
  if (sourceName === 'FV' || sourceName === '885') sourceName = 'Fakultas Vokasi USU';
  if (sourceName === 'DITMAWALUM') sourceName = 'DITMAWALUMNI USU';
  if (sourceName === 'DIRPLM') sourceName = 'DITPLM USU';
  if (sourceName === 'DIRPP') sourceName = 'DIRPP USU';

  // Jadwal & Lokasi spesifik untuk agenda
  const location = typeof item.content === 'object' && item.content?.location ? item.content.location : '';
  let scheduleDate = '';
  if (typeof item.content === 'object' && Array.isArray(item.content?.schedules) && item.content.schedules[0]) {
    const s = item.content.schedules[0];
    const sStart = Array.isArray(s) ? s[0] : s;
    if (sStart) {
      scheduleDate = formatIndoDate(sStart);
    }
  }

  return {
    id: item.id,
    title: item.title || 'Informasi Resmi USU',
    slug: item.slug || '',
    thumbnail: thumbnail || null,
    publishedAt: rawDate,
    dateFormatted: scheduleDate || dateFormatted,
    rawDateFormatted: dateFormatted,
    excerpt: excerpt || 'Informasi dan petunjuk teknis pelaksanaan kegiatan resmi.',
    content: contentHtml,
    category: categoryLabel,
    source: sourceName,
    writer: writer || sourceName,
    location: location || '',
    slugUrl: `/berita/${item.slug}`,
    previewUrl: item.preview_url || (item.slug ? `https://vokasi.usu.ac.id/id/${item.page_template || 'agenda'}/${item.slug}` : ''),
  };
}

/**
 * Fetch data post satker berdasarkan tab pilihan di homepage
 */
export async function fetchSatkerPostsByTab(tab = 'agenda', limit = 6) {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6500);

    let url = '';
    let defaultSource = 'Fakultas Vokasi USU';
    let defaultCategory = 'Agenda';

    if (tab === 'agenda') {
      url = `${SATKER_ENDPOINTS.FV_AGENDA}&limit=${limit}&page=1`;
      defaultCategory = 'Agenda Vokasi';
    } else if (tab === 'pengumuman') {
      url = `${SATKER_ENDPOINTS.FV_PENGUMUMAN}&limit=${limit}&page=1`;
      defaultCategory = 'Pengumuman Resmi';
    } else if (tab === 'kemahasiswaan') {
      url = `${SATKER_ENDPOINTS.FV_KEMAHASISWAAN}&limit=${limit}&page=1`;
      defaultCategory = 'Ormawa & Mahasiswa';
    } else if (tab === 'pusat') {
      // Gabungan DITMAWALUMNI (Beasiswa/Karir) & DIRPP (KKN-T)
      url = `${SATKER_ENDPOINTS.DITMAWA_BEASISWA}&limit=${limit}&page=1`;
      defaultSource = 'DITMAWALUMNI USU';
      defaultCategory = 'Beasiswa USU';
    } else {
      url = `${SATKER_ENDPOINTS.FV_AGENDA}&limit=${limit}&page=1`;
    }

    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'PKK-Vokasi-USU-Client/1.0',
      },
      next: { revalidate: 300 }, // Cache 5 menit di Next.js
    });

    clearTimeout(timeout);

    if (!res.ok) {
      throw new Error(`HTTP error ${res.status}`);
    }

    const json = await res.json();
    const rawData = json?.post?.data || [];
    const total = json?.post?.total || rawData.length;

    const data = rawData
      .map((item) => normalizeSatkerPost(item, defaultSource, defaultCategory))
      .filter(Boolean);

    return {
      success: true,
      tab,
      total,
      data,
    };
  } catch (error) {
    console.warn(`[FETCH_SATKER_${tab.toUpperCase()}_WARN]`, error.message);
    return {
      success: false,
      tab,
      total: 0,
      data: [],
      error: error.message,
    };
  }
}
