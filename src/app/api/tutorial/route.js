import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/src/lib/auth';
import { getCollection, setCollection, addItem, updateItem, deleteItem, KEYS } from '@/src/lib/redis';
import { INITIAL_TUTORIAL } from '@/src/lib/tutorialData';

export const dynamic = 'force-dynamic';

async function ensureTutorialData() {
  const data = await getCollection(KEYS.TUTORIAL);
  if (!data || data.length === 0) {
    await setCollection(KEYS.TUTORIAL, INITIAL_TUTORIAL);
    return INITIAL_TUTORIAL;
  }
  return data;
}

export async function GET(request) {
  try {
    const list = await ensureTutorialData();
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('q')?.toLowerCase()?.trim();
    const kategori = searchParams.get('kategori');
    const tipe = searchParams.get('tipe');

    let result = [...list];

    // Filter Kategori
    if (kategori && kategori !== 'Semua' && kategori !== 'Semua Kategori') {
      result = result.filter(item => item.kategori === kategori);
    }

    // Filter Tipe / Platform ('youtube' | 'drive')
    if (tipe && tipe !== 'all' && tipe !== 'Semua') {
      result = result.filter(item => item.tipe === tipe);
    }

    // Filter Search Query
    if (search) {
      result = result.filter(item => {
        const matchJudul = item.judul?.toLowerCase().includes(search);
        const matchDeskripsi = item.deskripsi?.toLowerCase().includes(search);
        const matchKategori = item.kategori?.toLowerCase().includes(search);
        const matchSumber = item.sumber?.toLowerCase().includes(search);
        const matchTags = Array.isArray(item.tags) && item.tags.some(t => t.toLowerCase().includes(search));
        return matchJudul || matchDeskripsi || matchKategori || matchSumber || matchTags;
      });
    }

    // Sort by urutan or id
    result.sort((a, b) => (a.urutan || 99) - (b.urutan || 99));

    return NextResponse.json({
      success: true,
      data: result,
      total: result.length,
      categories: [
        "Semua Kategori",
        "Pembelajaran & e-Learning",
        "Kemahasiswaan & Prestasi",
        "Akademik & Tugas Akhir",
        "Kealumnian & Karir",
        "Layanan IT & Fasilitas Kampus"
      ]
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !['SUPERADMIN', 'ADMIN'].includes(session.user?.role)) {
      return NextResponse.json({ success: false, error: 'Akses ditolak: Hanya Administrator yang diizinkan mengelola tutorial.' }, { status: 403 });
    }

    const body = await request.json();
    if (!body.judul || !body.link) {
      return NextResponse.json({ success: false, error: 'Judul tutorial dan tautan (URL) wajib diisi.' }, { status: 400 });
    }

    const isYoutube = body.link.includes('youtube.com') || body.link.includes('youtu.be');
    let videoId = null;
    if (isYoutube) {
      const match = body.link.match(/(?:v=|\/)([0-9A-Za-z_-]{11})(?:[&?]|$)/);
      if (match) videoId = match[1];
    }

    const newTutorial = {
      id: `tut-${Date.now()}`,
      judul: body.judul.trim(),
      deskripsi: body.deskripsi?.trim() || 'Panduan tutorial resmi layanan akademik & kemahasiswaan Universitas Sumatera Utara.',
      kategori: body.kategori || 'Umum',
      tipe: isYoutube ? 'youtube' : body.link.includes('drive.google.com') ? 'drive' : 'link',
      link: body.link.trim(),
      videoId: videoId,
      thumbnail: videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : body.thumbnail || '/assets/tutorial/drive-prestasi-thumb.webp',
      sumber: body.sumber || (isYoutube ? 'YouTube Resmi USU' : 'Dokumen Panduan USU'),
      platform: isYoutube ? 'YouTube Video' : 'Google Drive Document',
      durasi: isYoutube ? 'Video Tutorial' : 'Dokumen Panduan',
      tags: Array.isArray(body.tags) ? body.tags : (body.tags ? body.tags.split(',').map(s => s.trim()) : ['Panduan', 'Tutorial']),
      badge: isYoutube ? 'Video Resmi' : 'Dokumen Panduan',
      urutan: Number(body.urutan) || 10,
      createdAt: new Date().toISOString(),
    };

    const currentList = await ensureTutorialData();
    currentList.push(newTutorial);
    await setCollection(KEYS.TUTORIAL, currentList);

    return NextResponse.json({ success: true, data: newTutorial }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !['SUPERADMIN', 'ADMIN'].includes(session.user?.role)) {
      return NextResponse.json({ success: false, error: 'Akses ditolak: Hanya Administrator yang diizinkan mengubah tutorial.' }, { status: 403 });
    }

    const body = await request.json();
    if (!body.id) {
      return NextResponse.json({ success: false, error: 'ID Tutorial wajib disertakan.' }, { status: 400 });
    }

    const currentList = await ensureTutorialData();
    const index = currentList.findIndex(t => t.id === body.id);
    if (index === -1) {
      return NextResponse.json({ success: false, error: 'Tutorial tidak ditemukan.' }, { status: 404 });
    }

    currentList[index] = {
      ...currentList[index],
      ...body,
      updatedAt: new Date().toISOString(),
    };

    await setCollection(KEYS.TUTORIAL, currentList);
    return NextResponse.json({ success: true, data: currentList[index] });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !['SUPERADMIN', 'ADMIN'].includes(session.user?.role)) {
      return NextResponse.json({ success: false, error: 'Akses ditolak: Hanya Administrator yang diizinkan menghapus tutorial.' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ success: false, error: 'Parameter id tutorial wajib disertakan.' }, { status: 400 });
    }

    const currentList = await ensureTutorialData();
    const updated = currentList.filter(t => t.id !== id);
    await setCollection(KEYS.TUTORIAL, updated);

    return NextResponse.json({ success: true, message: 'Tutorial berhasil dihapus.' });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
