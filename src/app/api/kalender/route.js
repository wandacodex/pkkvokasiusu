import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/src/lib/auth';
import { redis, KEYS } from '@/src/lib/redis';
import {
  ACADEMIC_CALENDARS,
  CATEGORY_NAMES_MAP,
  formatIndoDateRange,
  fetchOfficialUsuCalendar,
  OFFICIAL_USU_KALENDER_API,
  OFFICIAL_USU_KALENDER_PAGE
} from '@/src/lib/kalenderData';

export const dynamic = 'force-dynamic';

async function getStoredCalendars(forceSync = false) {
  try {
    if (forceSync) {
      const apiResult = await fetchOfficialUsuCalendar();
      if (apiResult.success && Array.isArray(apiResult.data) && apiResult.data.length > 0) {
        await redis.set(KEYS.KALENDER, JSON.stringify(apiResult.data));
        return { data: apiResult.data, syncedFromApi: true, lastSyncedAt: apiResult.syncedAt };
      }
    }

    const raw = await redis.get(KEYS.KALENDER);
    if (!raw) {
      // Coba fetch pertama kali dari API resmi USU
      const apiResult = await fetchOfficialUsuCalendar();
      if (apiResult.success && Array.isArray(apiResult.data) && apiResult.data.length > 0) {
        await redis.set(KEYS.KALENDER, JSON.stringify(apiResult.data));
        return { data: apiResult.data, syncedFromApi: true, lastSyncedAt: apiResult.syncedAt };
      }
      // Jika API offline, gunakan ACADEMIC_CALENDARS
      await redis.set(KEYS.KALENDER, JSON.stringify(ACADEMIC_CALENDARS));
      return { data: ACADEMIC_CALENDARS, syncedFromApi: false, lastSyncedAt: new Date().toISOString() };
    }

    const data = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (!Array.isArray(data) || data.length === 0) {
      await redis.set(KEYS.KALENDER, JSON.stringify(ACADEMIC_CALENDARS));
      return { data: ACADEMIC_CALENDARS, syncedFromApi: false, lastSyncedAt: new Date().toISOString() };
    }
    return { data, syncedFromApi: false, lastSyncedAt: data[0]?.lastSyncedAt || new Date().toISOString() };
  } catch (err) {
    console.error('Error reading KALENDER from Redis / API:', err);
    return { data: ACADEMIC_CALENDARS, syncedFromApi: false, lastSyncedAt: new Date().toISOString() };
  }
}

async function saveCalendars(calendars) {
  await redis.set(KEYS.KALENDER, JSON.stringify(calendars));
}

// 1. GET: Ambil seluruh data kalender (atau spesifik tahun tertentu, atau sinkronkan via ?sync=true)
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const forceSync = searchParams.get('sync') === 'true';
    const year = searchParams.get('year');

    const result = await getStoredCalendars(forceSync);
    const calendars = result.data;

    const activeCal = calendars.find(c => c.isActive) || calendars[0];

    const metadata = {
      sumberResmi: OFFICIAL_USU_KALENDER_PAGE,
      endpointApi: OFFICIAL_USU_KALENDER_API,
      terakhirDisinkronkan: result.lastSyncedAt,
      syncedFromApi: result.syncedFromApi,
      totalTahun: calendars.length,
      tahunAktif: activeCal?.year || '2026/2027',
      pdfResmiUrl: activeCal?.pdfUrl || 'https://konten.usu.ac.id/storage/year/2026-08/satker/0/statis/documents/dvCQ5pNd_sk-kalender-akademik-ta-20262027.pdf'
    };

    if (year) {
      const found = calendars.find(c => c.year === year);
      if (found) {
        return NextResponse.json({ success: true, data: found, metadata });
      }
    }

    return NextResponse.json({ success: true, data: calendars, metadata });
  } catch (error) {
    console.error('[API_KALENDER_GET_ERROR]', error);
    return NextResponse.json(
      { success: false, error: 'Gagal memuat data kalender akademik.' },
      { status: 500 }
    );
  }
}

// 2. POST: Tambah kegiatan baru, Sinkronkan API USU, atau Reset ke data resmi USU
export async function POST(request) {
  try {
    const { searchParams } = new URL(request.url);
    const isSync = searchParams.get('sync') === 'true';
    const isReset = searchParams.get('reset') === 'true';

    // A. Sinkronisasi langsung dari API resmi USU
    if (isSync) {
      const apiResult = await fetchOfficialUsuCalendar();
      if (apiResult.success && Array.isArray(apiResult.data) && apiResult.data.length > 0) {
        await saveCalendars(apiResult.data);
        return NextResponse.json({
          success: true,
          data: apiResult.data,
          message: 'Kalender akademik berhasil disinkronkan langsung dari API resmi USU (konten.usu.ac.id).',
          syncedAt: apiResult.syncedAt,
          sumberResmi: OFFICIAL_USU_KALENDER_PAGE
        });
      } else {
        return NextResponse.json(
          {
            success: false,
            error: `Gagal menyinkronkan dengan API resmi USU: ${apiResult.error || 'Server tidak merespons'}.`
          },
          { status: 502 }
        );
      }
    }

    // B. Reset ke data default resmi USU (Khusus Admin)
    if (isReset) {
      const session = await getServerSession(authOptions);
      if (!session) {
        return NextResponse.json(
          { success: false, error: 'Akses ditolak. Sesi administrator diperlukan untuk mereset data.' },
          { status: 401 }
        );
      }

      const apiResult = await fetchOfficialUsuCalendar();
      const targetData = (apiResult.success && apiResult.data) ? apiResult.data : ACADEMIC_CALENDARS;
      await saveCalendars(targetData);
      return NextResponse.json({
        success: true,
        data: targetData,
        message: 'Kalender akademik berhasil direset ke data resmi standar USU.'
      });
    }

    // C. Tambah kegiatan baru (Khusus Admin)
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Akses ditolak. Sesi administrator diperlukan.' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { year, title, category, semester, startDate, endDate, type, description, link, time } = body;

    if (!year || !title || !startDate) {
      return NextResponse.json(
        { success: false, error: 'Tahun Akademik, Judul Kegiatan, dan Tanggal Mulai wajib diisi.' },
        { status: 400 }
      );
    }

    const stored = await getStoredCalendars();
    const calendars = stored.data;
    const targetCalendarIndex = calendars.findIndex(c => c.year === year);
    if (targetCalendarIndex === -1) {
      return NextResponse.json(
        { success: false, error: `Tahun Akademik ${year} tidak ditemukan.` },
        { status: 404 }
      );
    }

    const cleanStartDate = String(startDate).trim();
    const cleanEndDate = endDate ? String(endDate).trim() : cleanStartDate;
    const cleanCategory = String(category || 'perkuliahan').trim();

    const newEvent = {
      id: `evt_${year.replace('/', '_')}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      title: String(title).trim(),
      type: type || 'tidak-libur',
      category: cleanCategory,
      categoryLabel: CATEGORY_NAMES_MAP[cleanCategory] || cleanCategory,
      startDate: cleanStartDate,
      endDate: cleanEndDate,
      date: [cleanStartDate, cleanEndDate],
      dateFormatted: formatIndoDateRange(cleanStartDate, cleanEndDate),
      semester: semester === 'genap' ? 'genap' : 'ganjil',
      description: description ? String(description).trim() : '',
      link: link ? String(link).trim() : '',
      time: time ? String(time).trim() : ''
    };

    calendars[targetCalendarIndex].events.push(newEvent);
    await saveCalendars(calendars);

    return NextResponse.json({
      success: true,
      data: newEvent,
      message: 'Kegiatan baru berhasil ditambahkan ke kalender akademik.'
    });
  } catch (error) {
    console.error('[API_KALENDER_POST_ERROR]', error);
    return NextResponse.json(
      { success: false, error: 'Terjadi kesalahan sistem saat menyimpan kegiatan baru.' },
      { status: 500 }
    );
  }
}

// 3. PUT: Edit kegiatan yang sudah ada (Khusus Admin)
export async function PUT(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Akses ditolak. Sesi administrator diperlukan.' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { year, id, title, category, semester, startDate, endDate, type, description, link, time } = body;

    if (!year || !id || !title || !startDate) {
      return NextResponse.json(
        { success: false, error: 'ID, Tahun Akademik, Judul Kegiatan, dan Tanggal Mulai wajib diisi.' },
        { status: 400 }
      );
    }

    const stored = await getStoredCalendars();
    const calendars = stored.data;
    const targetCal = calendars.find(c => c.year === year);
    if (!targetCal) {
      return NextResponse.json(
        { success: false, error: `Tahun Akademik ${year} tidak ditemukan.` },
        { status: 404 }
      );
    }

    const eventIndex = targetCal.events.findIndex(e => String(e.id) === String(id));
    if (eventIndex === -1) {
      return NextResponse.json(
        { success: false, error: 'Kegiatan tidak ditemukan.' },
        { status: 404 }
      );
    }

    const cleanStartDate = String(startDate).trim();
    const cleanEndDate = endDate ? String(endDate).trim() : cleanStartDate;
    const cleanCategory = String(category || targetCal.events[eventIndex].category).trim();

    const updatedEvent = {
      ...targetCal.events[eventIndex],
      title: String(title).trim(),
      type: type || targetCal.events[eventIndex].type || 'tidak-libur',
      category: cleanCategory,
      categoryLabel: CATEGORY_NAMES_MAP[cleanCategory] || cleanCategory,
      startDate: cleanStartDate,
      endDate: cleanEndDate,
      date: [cleanStartDate, cleanEndDate],
      dateFormatted: formatIndoDateRange(cleanStartDate, cleanEndDate),
      semester: semester === 'genap' ? 'genap' : 'ganjil',
      description: description !== undefined ? String(description).trim() : targetCal.events[eventIndex].description,
      link: link !== undefined ? String(link).trim() : targetCal.events[eventIndex].link,
      time: time !== undefined ? String(time).trim() : targetCal.events[eventIndex].time
    };

    targetCal.events[eventIndex] = updatedEvent;
    await saveCalendars(calendars);

    return NextResponse.json({
      success: true,
      data: updatedEvent,
      message: 'Kegiatan kalender akademik berhasil diperbarui.'
    });
  } catch (error) {
    console.error('[API_KALENDER_PUT_ERROR]', error);
    return NextResponse.json(
      { success: false, error: 'Terjadi kesalahan sistem saat memperbarui kegiatan.' },
      { status: 500 }
    );
  }
}

// 4. DELETE: Hapus kegiatan dari kalender (Khusus Admin)
export async function DELETE(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Akses ditolak. Sesi administrator diperlukan.' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    let year = searchParams.get('year');
    let id = searchParams.get('id');

    if (!id) {
      const body = await request.json().catch(() => ({}));
      year = year || body.year;
      id = id || body.id;
    }

    if (!year || !id) {
      return NextResponse.json(
        { success: false, error: 'Parameter year dan id wajib disertakan.' },
        { status: 400 }
      );
    }

    const stored = await getStoredCalendars();
    const calendars = stored.data;
    const targetCal = calendars.find(c => c.year === year);
    if (!targetCal) {
      return NextResponse.json(
        { success: false, error: `Tahun Akademik ${year} tidak ditemukan.` },
        { status: 404 }
      );
    }

    const initialLength = targetCal.events.length;
    targetCal.events = targetCal.events.filter(e => String(e.id) !== String(id));

    if (targetCal.events.length === initialLength) {
      return NextResponse.json(
        { success: false, error: 'Kegiatan tidak ditemukan di tahun akademik ini.' },
        { status: 404 }
      );
    }

    await saveCalendars(calendars);

    return NextResponse.json({
      success: true,
      message: 'Kegiatan berhasil dihapus dari kalender akademik.'
    });
  } catch (error) {
    console.error('[API_KALENDER_DELETE_ERROR]', error);
    return NextResponse.json(
      { success: false, error: 'Terjadi kesalahan sistem saat menghapus kegiatan.' },
      { status: 500 }
    );
  }
}
