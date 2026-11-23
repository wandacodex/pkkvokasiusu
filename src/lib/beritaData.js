/**
 * Integrasi Resmi API Berita Universitas Sumatera Utara (USU) & Fakultas Vokasi (FV)
 * 1. Berita Pusat USU: https://konten.usu.ac.id/api/post?site=USU&lang=id&category=berita&limit=10&page=1
 * 2. Berita Fakultas Vokasi: https://vokasi.usu.ac.id/api/post?site=FV&lang=id&category=berita&limit=10&page=1
 */

export const USU_BERITA_PUSAT_BASE = 'https://konten.usu.ac.id/api/post';
export const USU_BERITA_VOKASI_BASE = 'https://vokasi.usu.ac.id/api/post';

export const MONTH_NAMES_ID = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

export function formatIndoNewsDate(dateInput) {
  if (!dateInput) return '-';
  try {
    const d = new Date(dateInput);
    if (isNaN(d.getTime())) return String(dateInput);
    const day = d.getDate();
    const month = MONTH_NAMES_ID[d.getMonth()];
    const year = d.getFullYear();
    return `${day} ${month} ${year}`;
  } catch {
    return String(dateInput);
  }
}

export function normalizeNewsItem(item, site = 'FV') {
  if (!item) return null;

  const dateFormatted = formatIndoNewsDate(item.published_at || item.created_at);
  const categories = Array.isArray(item.categories)
    ? item.categories.map(c => c.name || c.slug).filter(Boolean)
    : ['Berita'];

  const categoryLabel = categories[0] || 'Berita';
  const siteLabel = site === 'FV' ? 'Fakultas Vokasi' : 'Universitas Sumatera Utara';
  const sourceWeb = item.preview_url || (site === 'FV' ? `https://vokasi.usu.ac.id/id/berita/${item.slug}` : `https://www.usu.ac.id/id/berita/${item.slug}`);

  let excerpt = item.excerpt || item.short_content || '';
  let contentHtml = '';

  if (typeof item.content === 'object' && item.content !== null) {
    contentHtml = item.content.description || '';
    if (!excerpt && contentHtml) {
      excerpt = contentHtml.replace(/<[^>]*>/g, '').trim().substring(0, 160) + '...';
    }
  } else if (typeof item.content === 'string') {
    contentHtml = item.content;
    if (!excerpt && contentHtml) {
      excerpt = contentHtml.replace(/<[^>]*>/g, '').trim().substring(0, 160) + '...';
    }
  }

  return {
    id: item.id,
    title: item.title || 'Warta Resmi USU',
    slug: item.slug || '',
    thumbnail: item.thumbnail_url || item.thumbnail || 'https://konten.usu.ac.id/storage/posts/Nov-2026/74283/DSC_9285.webp',
    publishedAt: item.published_at || item.created_at || '',
    dateFormatted,
    excerpt: excerpt || 'Warta dan informasi resmi Universitas Sumatera Utara.',
    shortContent: excerpt,
    content: contentHtml || excerpt,
    writer: item.writer?.name || (site === 'FV' ? 'Humas Fakultas Vokasi' : 'Humas USU'),
    categories,
    categoryLabel,
    site,
    siteLabel,
    sourceWeb,
    linkBaca: `/berita/${item.slug}`,
    subUnit: item.sub_units?.[0]?.name || (site === 'FV' ? 'Fakultas Vokasi' : 'USU'),
  };
}

/**
 * Fetch daftar berita resmi dari server USU / Vokasi
 */
export async function fetchBeritaList({ site = 'FV', limit = 6, page = 1, searchQuery = '' } = {}) {
  const isVokasi = site === 'FV';
  const baseUrl = isVokasi ? USU_BERITA_VOKASI_BASE : USU_BERITA_PUSAT_BASE;
  const siteCode = isVokasi ? 'FV' : 'USU';

  let url = `${baseUrl}?site=${siteCode}&lang=id&category=berita&limit=${limit}&page=${page}`;
  if (searchQuery && searchQuery.trim()) {
    url += `&q=${encodeURIComponent(searchQuery.trim())}`;
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 7000);

    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'PKK-Vokasi-USU-News/1.0',
      },
      next: { revalidate: 300 }, // Cache 5 menit di Next.js
    });

    clearTimeout(timeout);

    if (!res.ok) {
      throw new Error(`Server berita merespons HTTP ${res.status}`);
    }

    const json = await res.json();
    const rawData = json?.post?.data || [];
    const total = json?.post?.total || rawData.length;
    const totalPages = json?.post?.last_page || Math.ceil(total / limit) || 1;

    const items = rawData
      .map(item => normalizeNewsItem(item, siteCode))
      .filter(Boolean);

    return {
      success: true,
      data: items,
      total,
      page: Number(page),
      totalPages,
      site: siteCode,
      sourceUrl: url,
    };
  } catch (error) {
    console.warn('[FETCH_BERITA_ERROR]', error.message);
    return {
      success: false,
      error: error.message,
      data: [],
      total: 0,
      page: 1,
      totalPages: 1,
      site: siteCode,
    };
  }
}

/**
 * Fetch detail 1 artikel berita berdasarkan slug
 */
export async function fetchBeritaDetail(slug, site = 'FV') {
  if (!slug) return { success: false, error: 'Slug artikel berita wajib disertakan' };

  const isVokasi = site === 'FV';
  const baseUrl = isVokasi ? USU_BERITA_VOKASI_BASE : USU_BERITA_PUSAT_BASE;
  const siteCode = isVokasi ? 'FV' : 'USU';

  const url = `${baseUrl}?site=${siteCode}&lang=id&slug=${encodeURIComponent(slug)}`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 7000);

    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'PKK-Vokasi-USU-News/1.0',
      },
      next: { revalidate: 300 },
    });

    clearTimeout(timeout);

    if (!res.ok) {
      throw new Error(`Server berita merespons HTTP ${res.status}`);
    }

    const json = await res.json();
    const postData = json?.post?.data ? json.post.data[0] : json?.post;

    if (!postData) {
      return { success: false, error: 'Artikel berita tidak ditemukan' };
    }

    const normalized = normalizeNewsItem(postData, siteCode);
    return {
      success: true,
      data: normalized,
    };
  } catch (error) {
    console.warn('[FETCH_BERITA_DETAIL_ERROR]', error.message);
    return {
      success: false,
      error: error.message,
      data: null,
    };
  }
}
