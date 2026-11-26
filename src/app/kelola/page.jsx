'use client';

import { useState, useEffect } from 'react';
import { useSession, signOut } from 'next-auth/react';
import Link from 'next/link';
import {
  Database,
  GraduationCap,
  Award,
  Briefcase,
  Plus,
  Search,
  Edit2,
  Trash2,
  RotateCcw,
  Download,
  Lock,
  LogIn,
  LogOut,
  ShieldCheck,
  UserCheck,
  AlertTriangle,
  FileSpreadsheet,
  FileText,
  Calendar,
  Users,
  ChevronLeft,
  ChevronRight,
  Filter,
  RefreshCw,
  ExternalLink,
  ShieldAlert,
  ArrowRight,
  X
} from 'lucide-react';
import { PRODI_LIST } from '@/src/lib/mockData';
import ModalForm from '@/src/components/ModalForm';
import ConfirmModal from '@/src/components/ConfirmModal';
import Toast from '@/src/components/Toast';
import dynamic from 'next/dynamic';
import ExcelImportModal from '@/src/components/ExcelImportModal';
const SuratGeneratorModal = dynamic(() => import('@/src/components/SuratGeneratorModal'), {
  ssr: false,
});
import { downloadSampleTemplate, exportDataToExcel } from '@/src/lib/excelHelper';
import UsuMotion from '@/src/components/UsuMotion';

export default function KelolaDataPage() {
  const { data: session, status } = useSession();
  const [activeTab, setActiveTab] = useState('beasiswa'); // 'beasiswa' | 'prestasi' | 'tracer' | 'kegiatan' | 'users'
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 25;
  const [excelImportOpen, setExcelImportOpen] = useState(false);
  const [suratGeneratorOpen, setSuratGeneratorOpen] = useState(false);

  // Search & Filter States
  // 1. Beasiswa
  const [beasiswaJenisFilter, setBeasiswaJenisFilter] = useState('Semua');
  const [beasiswaTahunFilter, setBeasiswaTahunFilter] = useState('Semua');
  const [beasiswaProdiFilter, setBeasiswaProdiFilter] = useState('Semua');

  // 2. Mahasiswa Berprestasi
  const [prestasiProdiFilter, setPrestasiProdiFilter] = useState('Semua');
  const [prestasiTingkatFilter, setPrestasiTingkatFilter] = useState('Semua');
  const [prestasiTahunFilter, setPrestasiTahunFilter] = useState('Semua');

  // 3. Tracer Study
  const [tracerProdiFilter, setTracerProdiFilter] = useState('Semua');
  const [tracerStatusFilter, setTracerStatusFilter] = useState('Semua');

  // 4. Kegiatan
  const [kegiatanKategoriFilter, setKegiatanKategoriFilter] = useState('Semua');
  const [kegiatanSumberFilter, setKegiatanSumberFilter] = useState('Semua');

  // 5. Users (Admin Only)
  const [userCategoryFilter, setUserCategoryFilter] = useState('Semua');

  // Collections
  const [beasiswaList, setBeasiswaList] = useState([]);
  const [prestasiList, setPrestasiList] = useState([]);
  const [tracerList, setTracerList] = useState([]);
  const [kegiatanList, setKegiatanList] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncingKegiatan, setSyncingKegiatan] = useState(false);

  // CRUD Modals
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState('beasiswa');
  const [editingItem, setEditingItem] = useState(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deletingTarget, setDeletingTarget] = useState({ id: null, type: null });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  // Toast
  const [toast, setToast] = useState({ message: '', type: 'success' });

  // Auto lock filter jika pengguna adalah Pegawai
  useEffect(() => {
    if (session?.user?.role === 'PEGAWAI' && session.user.prodi) {
      setBeasiswaProdiFilter(session.user.prodi);
      setPrestasiProdiFilter(session.user.prodi);
      setTracerProdiFilter(session.user.prodi);
    }
  }, [session]);

  const fetchAllData = async () => {
    try {
      setLoading(true);
      const isPegawai = session?.user?.role === 'PEGAWAI';
      const pegawaiProdi = session?.user?.prodi;

      const prodiQuery = isPegawai && pegawaiProdi ? `?prodi=${encodeURIComponent(pegawaiProdi)}` : '';

      const promises = [
        fetch(`/api/beasiswa${prodiQuery}`).then(r => r.json()),
        fetch(`/api/prestasi${prodiQuery}`).then(r => r.json()),
        fetch(`/api/tracer${prodiQuery}`).then(r => r.json()),
        fetch('/api/kegiatan').then(r => r.json()),
      ];

      if (session?.user?.role === 'ADMIN') {
        promises.push(fetch('/api/users').then(r => r.json()));
      }

      const results = await Promise.all(promises);
      const [resBea, resPres, resTrc, resKeg, resUsers] = results;

      if (resBea.success) setBeasiswaList(resBea.data || []);
      if (resPres.success) setPrestasiList(resPres.data || []);
      if (resTrc.success) setTracerList(resTrc.data || []);
      if (resKeg.success) setKegiatanList(resKeg.data || []);
      if (resUsers && resUsers.success) setUsersList(resUsers.data || []);
    } catch (err) {
      console.error(err);
      setToast({ message: 'Gagal memuat data sistem', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status === 'authenticated') {
      fetchAllData();
    }
  }, [status, session]);

  const handleOpenAdd = (type) => {
    setModalType(type);
    setEditingItem(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (type, item) => {
    setModalType(type);
    setEditingItem(item);
    setModalOpen(true);
  };

  const handleOpenDelete = (type, id) => {
    setDeletingTarget({ type, id });
    setDeleteConfirmOpen(true);
  };

  const handleFormSubmit = async (formData) => {
    setIsSubmitting(true);
    try {
      const isEdit = Boolean(editingItem?.id);
      let endpoint = `/api/${modalType}`;
      if (modalType === 'user') endpoint = '/api/users';
      const method = isEdit ? 'PUT' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();

      if (data.success) {
        setToast({
          message: data.message || (isEdit ? `Data ${modalType} berhasil diperbarui` : `Data ${modalType} baru berhasil ditambahkan`),
          type: 'success',
        });
        setModalOpen(false);
        fetchAllData();
      } else {
        setToast({ message: data.error || 'Gagal menyimpan data', type: 'error' });
      }
    } catch (err) {
      console.error(err);
      setToast({ message: 'Terjadi kesalahan sistem', type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingTarget.id || !deletingTarget.type) return;
    setIsSubmitting(true);
    try {
      let endpoint = `/api/${deletingTarget.type}?id=${deletingTarget.id}`;
      if (deletingTarget.type === 'user') endpoint = `/api/users?id=${deletingTarget.id}`;

      const res = await fetch(endpoint, {
        method: 'DELETE',
      });
      const data = await res.json();

      if (data.success) {
        setToast({ message: data.message || 'Data berhasil dihapus dari database', type: 'success' });
        setDeleteConfirmOpen(false);
        fetchAllData();
      } else {
        setToast({ message: data.error || 'Gagal menghapus data', type: 'error' });
      }
    } catch (err) {
      console.error(err);
      setToast({ message: 'Gagal terhubung ke database', type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetDatabase = async () => {
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/seed?force=true');
      const data = await res.json();
      if (data.success) {
        setToast({
          message: 'Sistem basis data berhasil disinkronkan dengan data resmi Vokasi USU!',
          type: 'success',
        });
        setResetConfirmOpen(false);
        fetchAllData();
      } else {
        setToast({ message: data.error || 'Gagal menyinkronkan data', type: 'error' });
      }
    } catch (err) {
      console.error(err);
      setToast({ message: 'Gagal terhubung ke sistem basis data', type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSyncKegiatan = async () => {
    setSyncingKegiatan(true);
    try {
      const res = await fetch('/api/kegiatan/sync', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        setToast({ message: data.message, type: 'success' });
        fetchAllData();
      } else {
        setToast({ message: data.error || 'Gagal sinkronisasi kegiatan', type: 'error' });
      }
    } catch (err) {
      console.error(err);
      setToast({ message: 'Kendala koneksi ke server sinkronisasi', type: 'error' });
    } finally {
      setSyncingKegiatan(false);
    }
  };

  // 1. Loading State
  if (status === 'loading') {
    return (
      <div style={{ minHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', color: 'var(--usu-green)' }}>
          <div role="status" style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem' }}>
            Memeriksa Sesi Login...
            <UsuMotion variant="pixel-sec2" size="small" />
          </div>
          <p style={{ color: 'var(--text-light)', fontSize: '0.9rem' }}>Menghubungkan ke NextAuth Provider</p>
        </div>
      </div>
    );
  }

  // 2. Unauthenticated State
  if (status === 'unauthenticated' || !session) {
    return (
      <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '3rem 1.25rem' }}>
        <div
          style={{
            maxWidth: '500px',
            width: '100%',
            backgroundColor: '#ffffff',
            borderRadius: '24px',
            padding: '2.5rem',
            textAlign: 'center',
            boxShadow: 'var(--shadow-lg)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              backgroundColor: '#fef3c7',
              color: '#b45309',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1.25rem',
            }}
          >
            <Lock size={32} />
          </div>

          <span className="badge badge-gold" style={{ marginBottom: '0.5rem' }}>
            Akses Dibatasi
          </span>
          <h2 style={{ fontSize: '1.6rem', color: 'var(--usu-green-dark)', marginBottom: '0.5rem' }}>
            Otentikasi Pengelola Diperlukan
            <UsuMotion variant="plusx-sec2" />
          </h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: '1.75rem' }}>
            Halaman Panel Manajemen Data ditujukan khusus untuk Pegawai Program Studi dan Administrator Fakultas Vokasi USU.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <Link href="/login" className="btn btn-primary" style={{ width: '100%', padding: '0.85rem' }}>
              <LogIn size={16} />
              <span>Masuk ke Portal Terpadu (AIO)</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // 3. MAHASISWA Access Gate (Mahasiswa tidak diizinkan mengakses panel internal)
  if (session?.user?.role === 'MAHASISWA') {
    return (
      <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '3rem 1.25rem' }}>
        <div
          style={{
            maxWidth: '520px',
            width: '100%',
            backgroundColor: '#ffffff',
            borderRadius: '24px',
            padding: '2.5rem',
            textAlign: 'center',
            boxShadow: 'var(--shadow-lg)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              backgroundColor: '#fee2e2',
              color: '#dc2626',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1.25rem',
            }}
          >
            <ShieldAlert size={32} />
          </div>

          <span
            style={{
              backgroundColor: '#fee2e2',
              color: '#b91c1c',
              fontSize: '0.75rem',
              fontWeight: 700,
              padding: '0.25rem 0.75rem',
              borderRadius: '999px',
              display: 'inline-block',
              marginBottom: '0.65rem',
            }}
          >
            Batasan Hak Akses (RBAC)
          </span>

          <h2 style={{ fontSize: '1.5rem', color: 'var(--usu-brand-deep)', marginBottom: '0.5rem', fontWeight: 800 }}>
            Akses Panel Internal Ditolak
            <UsuMotion variant="circle-pri" />
          </h2>

          <p style={{ fontSize: '0.875rem', color: 'var(--text-light)', lineHeight: 1.6, marginBottom: '1.75rem' }}>
            Anda saat ini login sebagai <strong>{session.user.name}</strong> (NIM: {session.user.nim || session.user.username}).
            Sesuai kebijakan keamanan Role-Based Access Control (RBAC), akun mahasiswa tidak memiliki wewenang untuk melihat atau mengubah data administrasi internal.
          </p>

          <Link href="/mahasiswa/dashboard" className="btn btn-primary" style={{ width: '100%', padding: '0.85rem' }}>
            <GraduationCap size={18} />
            <span>Kembali ke Portal Layanan Mahasiswa</span>
          </Link>
        </div>
      </div>
    );
  }

  const isPegawai = session?.user?.role === 'PEGAWAI';
  const isAdmin = session?.user?.role === 'ADMIN';
  const pegawaiProdi = session?.user?.prodi;

  // Dynamic filter options
  const uniqueBeasiswaJenis = Array.from(new Set(beasiswaList.map(b => b.jenisBeasiswa))).filter(Boolean);
  const uniqueBeasiswaTahun = Array.from(new Set(beasiswaList.map(b => b.periodeTahun))).filter(Boolean).sort().reverse();
  const uniquePrestasiTahun = Array.from(new Set(prestasiList.map(p => p.tahun))).filter(Boolean).sort().reverse();

  // Reset Filters Function
  const handleResetFilters = () => {
    setSearchQuery('');
    setBeasiswaJenisFilter('Semua');
    setBeasiswaTahunFilter('Semua');
    if (!isPegawai) setBeasiswaProdiFilter('Semua');
    if (!isPegawai) setPrestasiProdiFilter('Semua');
    setPrestasiTingkatFilter('Semua');
    setPrestasiTahunFilter('Semua');
    if (!isPegawai) setTracerProdiFilter('Semua');
    setTracerStatusFilter('Semua');
    setKegiatanKategoriFilter('Semua');
    setKegiatanSumberFilter('Semua');
    setUserCategoryFilter('Semua');
    setPage(1);
  };

  const isFilterActive =
    Boolean(searchQuery) ||
    (activeTab === 'beasiswa' && (beasiswaJenisFilter !== 'Semua' || beasiswaTahunFilter !== 'Semua' || (!isPegawai && beasiswaProdiFilter !== 'Semua'))) ||
    (activeTab === 'prestasi' && ((!isPegawai && prestasiProdiFilter !== 'Semua') || prestasiTingkatFilter !== 'Semua' || prestasiTahunFilter !== 'Semua')) ||
    (activeTab === 'tracer' && ((!isPegawai && tracerProdiFilter !== 'Semua') || tracerStatusFilter !== 'Semua')) ||
    (activeTab === 'kegiatan' && (kegiatanKategoriFilter !== 'Semua' || kegiatanSumberFilter !== 'Semua')) ||
    (activeTab === 'users' && userCategoryFilter !== 'Semua');

  // Filtered lists for each tab
  const filteredBeasiswa = beasiswaList.filter(i => {
    const matchSearch =
      !searchQuery ||
      i.namaMahasiswa?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      i.nim?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      i.jenisBeasiswa?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      i.prodi?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchJenis = beasiswaJenisFilter === 'Semua' || i.jenisBeasiswa === beasiswaJenisFilter;
    const matchTahun = beasiswaTahunFilter === 'Semua' || String(i.periodeTahun) === String(beasiswaTahunFilter);
    const matchProdi = isPegawai ? (i.prodi === pegawaiProdi) : (beasiswaProdiFilter === 'Semua' || i.prodi === beasiswaProdiFilter);

    return matchSearch && matchJenis && matchTahun && matchProdi;
  });

  const filteredPrestasi = prestasiList.filter(i => {
    const matchSearch =
      !searchQuery ||
      i.nama?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      i.nim?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      i.namaKompetisi?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      i.capaian?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      i.penyelenggara?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      i.prodi?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchProdi = isPegawai ? (i.prodi === pegawaiProdi) : (prestasiProdiFilter === 'Semua' || i.prodi === prestasiProdiFilter);
    const matchTingkat = prestasiTingkatFilter === 'Semua' 
      ? true 
      : (prestasiTingkatFilter === 'Wilayah/Provinsi' || prestasiTingkatFilter === 'Daerah')
        ? (i.tingkat === 'Wilayah/Provinsi' || i.tingkat === 'Regional' || i.tingkat === 'Daerah')
        : i.tingkat === prestasiTingkatFilter;
    const matchTahun = prestasiTahunFilter === 'Semua' || String(i.tahun) === String(prestasiTahunFilter);

    return matchSearch && matchProdi && matchTingkat && matchTahun;
  });

  const filteredTracer = tracerList.filter(i => {
    const matchSearch =
      !searchQuery ||
      i.namaAlumni?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      i.nim?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      i.statusPekerjaan?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      i.namaInstansi?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      i.prodi?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchProdi = isPegawai ? (i.prodi === pegawaiProdi) : (tracerProdiFilter === 'Semua' || i.prodi === tracerProdiFilter);
    const matchStatus = tracerStatusFilter === 'Semua' || i.statusPekerjaan === tracerStatusFilter;

    return matchSearch && matchProdi && matchStatus;
  });

  const filteredKegiatan = kegiatanList.filter(i => {
    const matchSearch =
      !searchQuery ||
      i.judul?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      i.deskripsi?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      i.penyelenggara?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchKat = kegiatanKategoriFilter === 'Semua' || i.kategori === kegiatanKategoriFilter;
    const matchSrc = kegiatanSumberFilter === 'Semua' || i.sumberId === kegiatanSumberFilter;

    return matchSearch && matchKat && matchSrc;
  });

  const filteredUsers = usersList.filter(u => {
    const matchSearch =
      !searchQuery ||
      u.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.username?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.prodi?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchCat = userCategoryFilter === 'Semua' || u.category === userCategoryFilter;

    return matchSearch && matchCat;
  });

  let activeList = filteredBeasiswa;
  if (activeTab === 'prestasi') activeList = filteredPrestasi;
  if (activeTab === 'tracer') activeList = filteredTracer;
  if (activeTab === 'kegiatan') activeList = filteredKegiatan;
  if (activeTab === 'users') activeList = filteredUsers;

  const totalPages = Math.ceil(activeList.length / pageSize) || 1;
  const paginatedRows = activeList.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div style={{ paddingBottom: '5rem' }}>
      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: '', type: 'success' })} />

      {/* Header Banner */}
      <section style={{ background: 'linear-gradient(135deg, #034825 0%, #067f42 65%, #022b16 100%)', color: '#ffffff', padding: '3.5rem 0 3.75rem', borderBottom: '4px solid var(--usu-gold)', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', right: '-40px', bottom: '-40px', width: '280px', height: '280px', opacity: 0.08, pointerEvents: 'none' }}>
          <img src="/ornament/circular-tra.svg" alt="" style={{ width: '100%', height: '100%' }} />
        </div>

        <div className="container" style={{ position: 'relative', zIndex: 10 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1.5rem' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.6rem', flexWrap: 'wrap' }}>
                <div className="title-fill title-fill--gold" style={{ marginBottom: 0 }}>
                  <div className="title-fill__icon">
                    <img src="/ornament/flower-ora.svg" alt="" />
                  </div>
                  <span className="title-fill__text">
                    {isAdmin ? 'Konsol Administrator Sistem' : 'Konsol Pegawai Program Studi'}
                  </span>
                </div>
                <span style={{ fontSize: '0.78rem', backgroundColor: 'rgba(255,255,255,0.15)', color: '#ffffff', padding: '0.25rem 0.75rem', borderRadius: '6px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                  <UserCheck size={13} style={{ color: '#86efac' }} />
                  <span>{session?.user?.name || 'Pengelola Vokasi'} ({session?.user?.role})</span>
                </span>
                {isPegawai && (
                  <span style={{ fontSize: '0.78rem', backgroundColor: '#0284c7', color: '#ffffff', padding: '0.25rem 0.75rem', borderRadius: '6px', fontWeight: 700 }}>
                    Penugasan: {pegawaiProdi}
                  </span>
                )}
              </div>

              <h1 style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.35rem)', color: '#ffffff', fontWeight: 800, marginBottom: '0.45rem', letterSpacing: '-0.02em' }}>
                Panel Manajemen Data Kemahasiswaan
                <UsuMotion variant="pixel-sec2" size="hero" />
              </h1>
              <p style={{ fontSize: '0.95rem', color: 'rgba(255, 255, 255, 0.88)', maxWidth: '680px', lineHeight: 1.6 }}>
                {isPegawai
                  ? `Pengelolaan basis data khusus Program Studi ${pegawaiProdi}. Seluruh hak akses dibatasi sesuai prinsip Data-Level Access Control.`
                  : 'Pusat administrasi terintegrasi Fakultas Vokasi USU: kelola seluruh modul, 21 Program Studi, sinkronisasi kegiatan DIRPP/Ditmawa/DitPLM, dan pengaturan hak akses pengguna.'}
              </p>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <button
                onClick={() => setSuratGeneratorOpen(true)}
                className="btn btn-gold btn-sm"
                title="Buka Generator Surat Mahasiswa Resmi"
              >
                <FileText size={15} />
                <span>Generator Surat (.docx)</span>
              </button>

              {isAdmin && (
                <button
                  onClick={() => setResetConfirmOpen(true)}
                  className="btn btn-outline-white btn-sm"
                  title="Sinkronkan ulang basis data ke dataset bawaan"
                >
                  <RotateCcw size={15} />
                  <span>Reset Seed Data</span>
                </button>
              )}

              <button
                onClick={() => signOut({ callbackUrl: '/' })}
                className="btn btn-sm btn-danger"
                style={{ padding: '0.5rem 0.9rem' }}
              >
                <LogOut size={15} />
                <span>Keluar Sesi</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Tabs Container */}
      <div className="container" style={{ marginTop: '2rem' }}>
        {isPegawai && (
          <div
            style={{
              padding: '0.75rem 1.25rem',
              backgroundColor: '#eff6ff',
              borderRadius: '12px',
              border: '1px solid #bfdbfe',
              color: '#1e40af',
              fontSize: '0.85rem',
              marginBottom: '1.25rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.5rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Lock size={16} />
              <span>
                <strong>Akses Terikat Prodi:</strong> Anda memiliki wewenang untuk melihat, menambahkan, dan mengedit data mahasiswa, beasiswa, prestasi, dan alumni khusus untuk <strong>{pegawaiProdi}</strong>.
              </span>
            </div>
            <span style={{ fontSize: '0.75rem', backgroundColor: '#dbeafe', color: '#1e40af', padding: '0.2rem 0.6rem', borderRadius: '6px', fontWeight: 700 }}>
              Data-Level Access Control Aktif
            </span>
          </div>
        )}

        <div className="tabs-container usu-module-tabs" style={{ overflowX: 'auto', whiteSpace: 'nowrap' }}>
          <button
            className={`tab-btn ${activeTab === 'beasiswa' ? 'active' : ''}`}
            onClick={() => { setActiveTab('beasiswa'); setSearchQuery(''); setPage(1); }}
          >
            <GraduationCap size={18} />
            <span>Beasiswa ({filteredBeasiswa.length})</span>
          </button>
          <button
            className={`tab-btn ${activeTab === 'prestasi' ? 'active' : ''}`}
            onClick={() => { setActiveTab('prestasi'); setSearchQuery(''); setPage(1); }}
          >
            <Award size={18} />
            <span>Mahasiswa Berprestasi ({filteredPrestasi.length})</span>
          </button>
          <button
            className={`tab-btn ${activeTab === 'tracer' ? 'active' : ''}`}
            onClick={() => { setActiveTab('tracer'); setSearchQuery(''); setPage(1); }}
          >
            <Briefcase size={18} />
            <span>Tracer Study ({filteredTracer.length})</span>
          </button>
          <button
            className={`tab-btn ${activeTab === 'kegiatan' ? 'active' : ''}`}
            onClick={() => { setActiveTab('kegiatan'); setSearchQuery(''); setPage(1); }}
          >
            <Calendar size={18} />
            <span>Kegiatan & Agenda ({filteredKegiatan.length})</span>
          </button>
          {isAdmin && (
            <button
              className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
              onClick={() => { setActiveTab('users'); setSearchQuery(''); setPage(1); }}
              style={{ backgroundColor: activeTab === 'users' ? '#fef3c7' : 'transparent', color: activeTab === 'users' ? '#b45309' : undefined }}
            >
              <Users size={18} />
              <span>Hak Akses & Pengguna ({usersList.length})</span>
            </button>
          )}
        </div>

        {/* Actions & Filters Console */}
        <div className="card usu-filter-panel" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem', paddingBottom: '1.25rem', borderBottom: '1px solid var(--border-subtle)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <span className="badge badge-green" style={{ fontSize: '0.85rem', padding: '0.35rem 0.75rem' }}>
                <Filter size={14} style={{ marginRight: '4px' }} />
                Kelola Modul: {
                  activeTab === 'beasiswa' ? 'Penerimaan Beasiswa' :
                  activeTab === 'prestasi' ? 'Prestasi Mahasiswa' :
                  activeTab === 'tracer' ? 'Bank Data Alumni' :
                  activeTab === 'kegiatan' ? 'Kegiatan Resmi (DIRPP/Ditmawa/DitPLM)' : 'Hak Akses Pengguna'
                }
              </span>
            </div>

            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', alignItems: 'center' }}>
              {activeTab === 'kegiatan' && (
                <button
                  type="button"
                  onClick={handleSyncKegiatan}
                  disabled={syncingKegiatan}
                  className="btn btn-gold btn-sm"
                  title="Sinkronkan data dengan sumber resmi DIRPP, DITMAWALUMNI, dan DITPLM"
                >
                  <RefreshCw size={14} className={syncingKegiatan ? 'spin-anim' : ''} />
                  <span>{syncingKegiatan ? 'Menyinkronkan...' : 'Sinkronkan Data Resmi'}</span>
                </button>
              )}

              {['beasiswa', 'prestasi', 'tracer'].includes(activeTab) && (
                <>
                  <button
                    type="button"
                    onClick={() => downloadSampleTemplate(activeTab)}
                    className="btn btn-outline btn-sm"
                    title="Unduh Format Excel Standar agar siap diisi"
                  >
                    <Download size={14} />
                    <span>Format Excel</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setExcelImportOpen(true)}
                    className="btn btn-sm"
                    style={{
                      backgroundColor: '#ecfdf5',
                      color: 'var(--usu-green-dark)',
                      border: '1px solid #a7f3d0',
                      fontWeight: 600,
                    }}
                    title="Unggah berkas Excel untuk import data massal"
                  >
                    <FileSpreadsheet size={15} />
                    <span>Import Excel</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const list = activeTab === 'beasiswa' ? filteredBeasiswa : activeTab === 'prestasi' ? filteredPrestasi : filteredTracer;
                      exportDataToExcel(list, activeTab);
                    }}
                    className="btn btn-outline btn-sm"
                    title="Ekspor data tabel saat ini ke file Excel .xlsx"
                  >
                    <Download size={14} />
                    <span>Export Excel</span>
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => handleOpenAdd(activeTab === 'users' ? 'user' : activeTab)}
                className="btn btn-primary btn-sm"
              >
                <Plus size={15} />
                <span>
                  Tambah {
                    activeTab === 'beasiswa' ? 'Beasiswa' :
                    activeTab === 'prestasi' ? 'Prestasi' :
                    activeTab === 'tracer' ? 'Alumni' :
                    activeTab === 'kegiatan' ? 'Kegiatan' : 'Pengguna Baru'
                  }
                </span>
              </button>
            </div>
          </div>

          {/* Module-Specific Search & Filter Toolbar */}
          {activeTab === 'beasiswa' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '0.85rem', alignItems: 'center' }}>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  placeholder="Cari nama, NIM, beasiswa..."
                  value={searchQuery}
                  onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
                  className="input-text"
                  style={{ paddingLeft: '2.4rem', height: '42px' }}
                />
                <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-light)' }} />
              </div>

              <div>
                <select
                  value={beasiswaJenisFilter}
                  onChange={(e) => { setBeasiswaJenisFilter(e.target.value); setPage(1); }}
                  className="select-input"
                  style={{ height: '42px', width: '100%' }}
                >
                  <option value="Semua">Semua Jenis Beasiswa</option>
                  {uniqueBeasiswaJenis.map((jenis) => (
                    <option key={jenis} value={jenis}>{jenis}</option>
                  ))}
                </select>
              </div>

              <div>
                <select
                  value={beasiswaTahunFilter}
                  onChange={(e) => { setBeasiswaTahunFilter(e.target.value); setPage(1); }}
                  className="select-input"
                  style={{ height: '42px', width: '100%' }}
                >
                  <option value="Semua">Semua Periode Tahun</option>
                  {uniqueBeasiswaTahun.map((thn) => (
                    <option key={thn} value={thn}>Tahun {thn}</option>
                  ))}
                </select>
              </div>

              <div>
                <select
                  value={beasiswaProdiFilter}
                  onChange={(e) => { setBeasiswaProdiFilter(e.target.value); setPage(1); }}
                  className="select-input"
                  style={{ height: '42px', width: '100%' }}
                  disabled={isPegawai}
                >
                  <option value="Semua">Semua Program Studi</option>
                  {PRODI_LIST.map((prodi) => (
                    <option key={prodi} value={prodi}>{prodi}</option>
                  ))}
                </select>
              </div>

              {isFilterActive && (
                <div>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="btn btn-outline btn-sm"
                    style={{ height: '42px', width: '100%', borderColor: '#fca5a5', color: '#b91c1c', backgroundColor: '#fef2f2' }}
                  >
                    <RotateCcw size={14} />
                    <span>Reset Filter</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'prestasi' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '0.85rem', alignItems: 'center' }}>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  placeholder="Cari nama, NIM, lomba, capaian..."
                  value={searchQuery}
                  onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
                  className="input-text"
                  style={{ paddingLeft: '2.4rem', height: '42px' }}
                />
                <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-light)' }} />
              </div>

              <div>
                <select
                  value={prestasiProdiFilter}
                  onChange={(e) => { setPrestasiProdiFilter(e.target.value); setPage(1); }}
                  className="select-input"
                  style={{ height: '42px', width: '100%' }}
                  disabled={isPegawai}
                >
                  <option value="Semua">Semua Program Studi</option>
                  {PRODI_LIST.map((prodi) => (
                    <option key={prodi} value={prodi}>{prodi}</option>
                  ))}
                </select>
              </div>

              <div>
                <select
                  value={prestasiTingkatFilter}
                  onChange={(e) => { setPrestasiTingkatFilter(e.target.value); setPage(1); }}
                  className="select-input"
                  style={{ height: '42px', width: '100%' }}
                >
                  <option value="Semua">Semua Tingkat</option>
                  <option value="Internasional">Internasional</option>
                  <option value="Nasional">Nasional</option>
                  <option value="Wilayah/Provinsi">Wilayah/Provinsi</option>
                </select>
              </div>

              <div>
                <select
                  value={prestasiTahunFilter}
                  onChange={(e) => { setPrestasiTahunFilter(e.target.value); setPage(1); }}
                  className="select-input"
                  style={{ height: '42px', width: '100%' }}
                >
                  <option value="Semua">Semua Tahun</option>
                  {uniquePrestasiTahun.map((thn) => (
                    <option key={thn} value={thn}>Tahun {thn}</option>
                  ))}
                </select>
              </div>

              {isFilterActive && (
                <div>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="btn btn-outline btn-sm"
                    style={{ height: '42px', width: '100%', borderColor: '#fca5a5', color: '#b91c1c', backgroundColor: '#fef2f2' }}
                  >
                    <RotateCcw size={14} />
                    <span>Reset Filter</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'tracer' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: '0.85rem', alignItems: 'center' }}>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  placeholder="Cari nama alumni, NIM, instansi..."
                  value={searchQuery}
                  onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
                  className="input-text"
                  style={{ paddingLeft: '2.4rem', height: '42px' }}
                />
                <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-light)' }} />
              </div>

              <div>
                <select
                  value={tracerProdiFilter}
                  onChange={(e) => { setTracerProdiFilter(e.target.value); setPage(1); }}
                  className="select-input"
                  style={{ height: '42px', width: '100%' }}
                  disabled={isPegawai}
                >
                  <option value="Semua">Semua Program Studi</option>
                  {PRODI_LIST.map((prodi) => (
                    <option key={prodi} value={prodi}>{prodi}</option>
                  ))}
                </select>
              </div>

              <div>
                <select
                  value={tracerStatusFilter}
                  onChange={(e) => { setTracerStatusFilter(e.target.value); setPage(1); }}
                  className="select-input"
                  style={{ height: '42px', width: '100%' }}
                >
                  <option value="Semua">Semua Status Karir</option>
                  <option value="Bekerja">Bekerja</option>
                  <option value="Wiraswasta">Wiraswasta</option>
                  <option value="Melanjutkan Pendidikan">Melanjutkan Pendidikan</option>
                  <option value="Belum Memungkinkan Bekerja">Belum Memungkinkan Bekerja</option>
                  <option value="Tidak Kerja Tetapi Sedang Mencari Pekerjaan">Mencari Kerja</option>
                </select>
              </div>

              {isFilterActive && (
                <div>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="btn btn-outline btn-sm"
                    style={{ height: '42px', width: '100%', borderColor: '#fca5a5', color: '#b91c1c', backgroundColor: '#fef2f2' }}
                  >
                    <RotateCcw size={14} />
                    <span>Reset Filter</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'kegiatan' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: '0.85rem', alignItems: 'center' }}>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  placeholder="Cari kegiatan, kompetisi..."
                  value={searchQuery}
                  onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
                  className="input-text"
                  style={{ paddingLeft: '2.4rem', height: '42px' }}
                />
                <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-light)' }} />
              </div>

              <div>
                <select
                  value={kegiatanKategoriFilter}
                  onChange={(e) => { setKegiatanKategoriFilter(e.target.value); setPage(1); }}
                  className="select-input"
                  style={{ height: '42px', width: '100%' }}
                >
                  <option value="Semua">Semua Kategori</option>
                  <option value="Kompetisi & Perlombaan">Kompetisi & Perlombaan</option>
                  <option value="Program Kreativitas Mahasiswa (PKM)">PKM</option>
                  <option value="Beasiswa & Bantuan Pendidikan">Beasiswa & Bantuan</option>
                  <option value="Pengembangan Mahasiswa">Pengembangan Mahasiswa</option>
                  <option value="Sosialisasi & Workshop">Sosialisasi & Workshop</option>
                  <option value="Kebijakan & Regulasi">Kebijakan & Regulasi</option>
                </select>
              </div>

              <div>
                <select
                  value={kegiatanSumberFilter}
                  onChange={(e) => { setKegiatanSumberFilter(e.target.value); setPage(1); }}
                  className="select-input"
                  style={{ height: '42px', width: '100%' }}
                >
                  <option value="Semua">Semua Sumber</option>
                  <option value="DIRPP">DIRPP USU (dirpp.usu.ac.id)</option>
                  <option value="DITMAWALUMNI">DITMAWALUMNI USU (ditmawalumni.usu.ac.id)</option>
                  <option value="DITPLM">DITPLM USU (ditplm.usu.ac.id)</option>
                </select>
              </div>

              {isFilterActive && (
                <div>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="btn btn-outline btn-sm"
                    style={{ height: '42px', width: '100%', borderColor: '#fca5a5', color: '#b91c1c', backgroundColor: '#fef2f2' }}
                  >
                    <RotateCcw size={14} />
                    <span>Reset Filter</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'users' && isAdmin && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: '0.85rem', alignItems: 'center' }}>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  placeholder="Cari nama pengguna, username, prodi..."
                  value={searchQuery}
                  onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
                  className="input-text"
                  style={{ paddingLeft: '2.4rem', height: '42px' }}
                />
                <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-light)' }} />
              </div>

              <div>
                <select
                  value={userCategoryFilter}
                  onChange={(e) => { setUserCategoryFilter(e.target.value); setPage(1); }}
                  className="select-input"
                  style={{ height: '42px', width: '100%' }}
                >
                  <option value="Semua">Semua Kategori Pengguna</option>
                  <option value="admin">Administrator</option>
                  <option value="pegawai">Pegawai Program Studi</option>
                  <option value="mahasiswa">Mahasiswa</option>
                </select>
              </div>

              {isFilterActive && (
                <div>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="btn btn-outline btn-sm"
                    style={{ height: '42px', width: '100%', borderColor: '#fca5a5', color: '#b91c1c', backgroundColor: '#fef2f2' }}
                  >
                    <RotateCcw size={14} />
                    <span>Reset Filter</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Filter Status Badge */}
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem', paddingTop: '0.85rem', borderTop: '1px dashed var(--border-subtle)', fontSize: '0.825rem', color: 'var(--text-muted)' }}>
            <div>
              Menampilkan <strong style={{ color: 'var(--usu-green-dark)' }}>{activeList.length}</strong> data{' '}
              {isFilterActive ? (
                <span>(hasil penyaringan)</span>
              ) : (
                <span>(total data)</span>
              )}
              <UsuMotion variant="stripe-pri" size="small" />
            </div>
            {isFilterActive && (
              <span style={{ color: '#b45309', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#f59e0b' }} />
                Filter aktif
              </span>
            )}
          </div>
        </div>

        {/* Loading Indicator */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--usu-green)', fontWeight: 600 }}>
            Memuat dan menyinkronkan data dengan sistem basis data...
          </div>
        ) : (
          <div>
            {/* === TAB 1: BEASISWA CRUD === */}
            {activeTab === 'beasiswa' && (
              <div role="region" aria-label="Kelola data beasiswa" tabIndex={0} className="table-wrapper">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th style={{ width: '60px' }}>No</th>
                      <th style={{ width: '150px' }}>NIM</th>
                      <th>Nama Mahasiswa</th>
                      <th>Program Studi</th>
                      <th>Jenis Beasiswa</th>
                      <th style={{ width: '90px', textAlign: 'center' }}>Periode</th>
                      <th style={{ textAlign: 'right' }}>Aksi Kelola</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedRows.length === 0 ? (
                      <tr>
                        <td colSpan={7} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                          Tidak ada data beasiswa yang sesuai dengan filter pencarian.
                        </td>
                      </tr>
                    ) : (
                      paginatedRows.map((item, idx) => (
                        <tr key={item.id}>
                          <td style={{ color: 'var(--text-light)', fontWeight: 600 }}>{(page - 1) * pageSize + idx + 1}</td>
                          <td>
                            <span style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--usu-green-dark)' }}>{item.nim}</span>
                          </td>
                          <td>
                            <div style={{ fontWeight: 700 }}>{item.namaMahasiswa}</div>
                          </td>
                          <td>{item.prodi}</td>
                          <td>
                            <span className="badge badge-green" style={{ fontSize: '0.8rem', fontWeight: 600 }}>{item.jenisBeasiswa}</span>
                          </td>
                          <td style={{ textAlign: 'center', fontWeight: 700, fontSize: '0.85rem' }}>
                            {item.periodeTahun || '-'}
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', gap: '0.35rem' }}>
                              <button
                                onClick={() => handleOpenEdit('beasiswa', item)}
                                style={{ padding: '6px', borderRadius: '6px', border: '1px solid var(--border-subtle)', background: '#ffffff', color: '#0284c7', cursor: 'pointer' }}
                                title="Edit"
                              >
                                <Edit2 size={15} />
                              </button>
                              <button
                                onClick={() => handleOpenDelete('beasiswa', item.id)}
                                style={{ padding: '6px', borderRadius: '6px', border: '1px solid var(--border-subtle)', background: '#ffffff', color: '#dc2626', cursor: 'pointer' }}
                                title="Hapus"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* === TAB 2: PRESTASI CRUD === */}
            {activeTab === 'prestasi' && (
              <div role="region" aria-label="Kelola data prestasi" tabIndex={0} className="table-wrapper">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th style={{ width: '50px' }}>No</th>
                      <th>Mahasiswa</th>
                      <th>Program Studi</th>
                      <th>Kompetisi / Kejuaraan</th>
                      <th>Capaian & Tingkat</th>
                      <th>Tahun</th>
                      <th>Dosen Pembimbing</th>
                      <th style={{ textAlign: 'right' }}>Aksi Kelola</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedRows.length === 0 ? (
                      <tr>
                        <td colSpan={8} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                          Tidak ada data prestasi yang sesuai dengan filter pencarian.
                        </td>
                      </tr>
                    ) : (
                      paginatedRows.map((item, idx) => (
                        <tr key={item.id}>
                          <td style={{ color: 'var(--text-light)', fontWeight: 600 }}>{(page - 1) * pageSize + idx + 1}</td>
                          <td>
                            <div style={{ fontWeight: 700 }}>{item.nama}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-light)', fontFamily: 'monospace' }}>{item.nim}</div>
                          </td>
                          <td>{item.prodi}</td>
                          <td>
                            <div style={{ fontWeight: 600, color: 'var(--usu-green-dark)' }}>{item.namaKompetisi}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>{item.penyelenggara}</div>
                          </td>
                          <td>
                            <div style={{ fontWeight: 700, color: '#b45309' }}>{item.capaian}</div>
                            <span className="badge badge-green" style={{ fontSize: '0.7rem' }}>{item.tingkat}</span>
                          </td>
                          <td style={{ fontWeight: 700 }}>{item.tahun}</td>
                          <td style={{ fontSize: '0.825rem' }}>{item.dosenPembimbing || '-'}</td>
                          <td style={{ textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', gap: '0.35rem' }}>
                              <button
                                onClick={() => handleOpenEdit('prestasi', item)}
                                style={{ padding: '6px', borderRadius: '6px', border: '1px solid var(--border-subtle)', background: '#ffffff', color: '#0284c7', cursor: 'pointer' }}
                                title="Edit"
                              >
                                <Edit2 size={15} />
                              </button>
                              <button
                                onClick={() => handleOpenDelete('prestasi', item.id)}
                                style={{ padding: '6px', borderRadius: '6px', border: '1px solid var(--border-subtle)', background: '#ffffff', color: '#dc2626', cursor: 'pointer' }}
                                title="Hapus"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* === TAB 3: TRACER CRUD === */}
            {activeTab === 'tracer' && (
              <div role="region" aria-label="Kelola data alumni" tabIndex={0} className="table-wrapper">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th style={{ width: '60px' }}>No</th>
                      <th>Alumni (Nama & NIM)</th>
                      <th>Program Studi & Angkatan</th>
                      <th>Status Tracer Study</th>
                      <th>Instansi / Posisi / Keterangan</th>
                      <th style={{ textAlign: 'right' }}>Aksi Kelola</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedRows.length === 0 ? (
                      <tr>
                        <td colSpan={6} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                          Tidak ada data tracer study yang sesuai dengan filter pencarian.
                        </td>
                      </tr>
                    ) : (
                      paginatedRows.map((item, idx) => (
                        <tr key={item.id}>
                          <td style={{ color: 'var(--text-light)', fontWeight: 600 }}>{(page - 1) * pageSize + idx + 1}</td>
                          <td>
                            <div style={{ fontWeight: 700 }}>{item.namaAlumni}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-light)', fontFamily: 'monospace' }}>{item.nim}</div>
                          </td>
                          <td>
                            <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>{item.prodi}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>Lulus Tahun {item.tahunLulus}</div>
                          </td>
                          <td>
                            <span
                              style={{
                                display: 'inline-block',
                                padding: '0.25rem 0.6rem',
                                borderRadius: '6px',
                                fontSize: '0.75rem',
                                fontWeight: 700,
                                backgroundColor:
                                  item.statusPekerjaan === 'Bekerja' ? '#ecfdf5' :
                                  item.statusPekerjaan === 'Wiraswasta' ? '#fffbeb' :
                                  item.statusPekerjaan === 'Melanjutkan Pendidikan' ? '#f0f9ff' :
                                  item.statusPekerjaan === 'Belum Memungkinkan Bekerja' ? '#f1f5f9' : '#f5f3ff',
                                color:
                                  item.statusPekerjaan === 'Bekerja' ? '#059669' :
                                  item.statusPekerjaan === 'Wiraswasta' ? '#b45309' :
                                  item.statusPekerjaan === 'Melanjutkan Pendidikan' ? '#0284c7' :
                                  item.statusPekerjaan === 'Belum Memungkinkan Bekerja' ? '#475569' : '#7c3aed',
                                border: '1px solid currentColor',
                              }}
                            >
                              {item.statusPekerjaan}
                            </span>
                          </td>
                          <td>
                            <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{item.namaInstansi || '-'}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>{item.posisiJabatan || '-'}</div>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', gap: '0.35rem' }}>
                              <button
                                onClick={() => handleOpenEdit('tracer', item)}
                                style={{ padding: '6px', borderRadius: '6px', border: '1px solid var(--border-subtle)', background: '#ffffff', color: '#0284c7', cursor: 'pointer' }}
                                title="Edit"
                              >
                                <Edit2 size={15} />
                              </button>
                              <button
                                onClick={() => handleOpenDelete('tracer', item.id)}
                                style={{ padding: '6px', borderRadius: '6px', border: '1px solid var(--border-subtle)', background: '#ffffff', color: '#dc2626', cursor: 'pointer' }}
                                title="Hapus"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* === TAB 4: KEGIATAN KEMAHASISWAAN CRUD === */}
            {activeTab === 'kegiatan' && (
              <div role="region" aria-label="Kelola data kegiatan" tabIndex={0} className="table-wrapper">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th style={{ width: '50px' }}>No</th>
                      <th>Judul Kegiatan & Agenda</th>
                      <th>Kategori</th>
                      <th>Sumber Resmi</th>
                      <th>Pelaksanaan</th>
                      <th>Batas Daftar</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedRows.length === 0 ? (
                      <tr>
                        <td colSpan={8} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                          Tidak ada kegiatan yang sesuai dengan filter pencarian.
                        </td>
                      </tr>
                    ) : (
                      paginatedRows.map((item, idx) => (
                        <tr key={item.id}>
                          <td style={{ color: 'var(--text-light)', fontWeight: 600 }}>{(page - 1) * pageSize + idx + 1}</td>
                          <td>
                            <div style={{ fontWeight: 700, color: 'var(--usu-brand-deep)' }}>{item.judul}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>{item.penyelenggara}</div>
                          </td>
                          <td>
                            <span className="badge badge-green" style={{ fontSize: '0.75rem' }}>{item.kategori}</span>
                          </td>
                          <td>
                            <a
                              href={item.sumberUrl}
                              target="_blank"
                              rel="noreferrer"
                              style={{
                                color: '#0284c7',
                                fontWeight: 700,
                                fontSize: '0.78rem',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '3px',
                                textDecoration: 'none',
                              }}
                            >
                              <span>{item.sumberNama}</span>
                              <ExternalLink size={12} />
                            </a>
                          </td>
                          <td style={{ fontSize: '0.825rem', whiteSpace: 'nowrap' }}>{item.tanggalPelaksanaan}</td>
                          <td style={{ fontSize: '0.825rem', color: '#b45309', fontWeight: 600, whiteSpace: 'nowrap' }}>
                            {item.batasPendaftaran || '-'}
                          </td>
                          <td>
                            <span
                              style={{
                                fontSize: '0.75rem',
                                fontWeight: 700,
                                padding: '0.2rem 0.5rem',
                                borderRadius: '6px',
                                backgroundColor: item.status === 'Aktif' ? '#ecfdf5' : '#f1f5f9',
                                color: item.status === 'Aktif' ? '#047857' : '#64748b',
                              }}
                            >
                              {item.status}
                            </span>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', gap: '0.35rem' }}>
                              <button
                                onClick={() => handleOpenEdit('kegiatan', item)}
                                style={{ padding: '6px', borderRadius: '6px', border: '1px solid var(--border-subtle)', background: '#ffffff', color: '#0284c7', cursor: 'pointer' }}
                                title="Edit"
                              >
                                <Edit2 size={15} />
                              </button>
                              <button
                                onClick={() => handleOpenDelete('kegiatan', item.id)}
                                style={{ padding: '6px', borderRadius: '6px', border: '1px solid var(--border-subtle)', background: '#ffffff', color: '#dc2626', cursor: 'pointer' }}
                                title="Hapus"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* === TAB 5: USERS & RBAC MANAGEMENT (ADMIN ONLY) === */}
            {activeTab === 'users' && isAdmin && (
              <div role="region" aria-label="Kelola pengguna dan hak akses" tabIndex={0} className="table-wrapper">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th style={{ width: '50px' }}>No</th>
                      <th>Pengguna</th>
                      <th>NIM Resmi</th>
                      <th>Tanggal Lahir</th>
                      <th>Peran & Kategori</th>
                      <th>Program Studi Penugasan</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedRows.length === 0 ? (
                      <tr>
                        <td colSpan={8} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                          Tidak ada akun pengguna yang sesuai dengan filter pencarian.
                        </td>
                      </tr>
                    ) : (
                      paginatedRows.map((user, idx) => (
                        <tr key={user.id}>
                          <td style={{ color: 'var(--text-light)', fontWeight: 600 }}>{(page - 1) * pageSize + idx + 1}</td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                              {user.photo ? (
                                <img
                                  src={user.photo}
                                  alt={user.name}
                                  style={{ width: '30px', height: '36px', objectFit: 'cover', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                                  onError={(e) => { e.currentTarget.style.display = 'none'; }}
                                />
                              ) : (
                                <div style={{ width: '30px', height: '36px', borderRadius: '4px', backgroundColor: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
                                  <Users size={14} />
                                </div>
                              )}
                              <div>
                                <div style={{ fontWeight: 700, color: 'var(--usu-brand-deep)' }}>{user.name}</div>
                                <div style={{ fontSize: '0.74rem', color: 'var(--text-light)' }}>{user.email}</div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.85rem', color: '#0f172a' }}>
                              {user.nim || user.username || '-'}
                            </span>
                          </td>
                          <td style={{ fontSize: '0.825rem', fontFamily: 'monospace' }}>
                            {user.tanggalLahir || '-'}
                          </td>
                          <td>
                            <span
                              style={{
                                fontSize: '0.75rem',
                                fontWeight: 700,
                                padding: '0.2rem 0.6rem',
                                borderRadius: '6px',
                                backgroundColor:
                                  user.role === 'ADMIN' ? 'rgba(255, 198, 0, 0.15)' :
                                  user.role === 'PEGAWAI' ? '#e0f2fe' : '#ecfdf5',
                                color:
                                  user.role === 'ADMIN' ? '#b45309' :
                                  user.role === 'PEGAWAI' ? '#0369a1' : '#047857',
                                border: '1px solid currentColor',
                              }}
                            >
                              {user.role} ({user.category})
                            </span>
                          </td>
                          <td>
                            {user.role === 'ADMIN' ? (
                              <span style={{ color: 'var(--text-light)', fontStyle: 'italic', fontSize: '0.8rem' }}>
                                Seluruh Program Studi (Akses Penuh)
                              </span>
                            ) : user.prodi ? (
                              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <Lock size={12} style={{ color: '#0284c7' }} />
                                <strong style={{ color: '#0369a1' }}>{user.prodi}</strong>
                              </div>
                            ) : (
                              <span style={{ color: '#ef4444', fontSize: '0.8rem' }}>Belum Ditugaskan</span>
                            )}
                          </td>
                          <td>
                            <span
                              style={{
                                fontSize: '0.72rem',
                                fontWeight: 700,
                                padding: '0.2rem 0.5rem',
                                borderRadius: '4px',
                                backgroundColor: user.status === 'AKTIF' ? '#ecfdf5' : '#fef2f2',
                                color: user.status === 'AKTIF' ? '#047857' : '#dc2626',
                              }}
                            >
                              {user.status || 'AKTIF'}
                            </span>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', gap: '0.35rem' }}>
                              <button
                                onClick={() => handleOpenEdit('user', user)}
                                style={{ padding: '6px', borderRadius: '6px', border: '1px solid var(--border-subtle)', background: '#ffffff', color: '#0284c7', cursor: 'pointer' }}
                                title="Edit Hak Akses & Penugasan Prodi"
                              >
                                <Edit2 size={15} />
                              </button>
                              {user.id !== 'usr_admin_wanda' && user.id !== 'usr_admin_official' && (
                                <button
                                  onClick={() => handleOpenDelete('user', user.id)}
                                  style={{ padding: '6px', borderRadius: '6px', border: '1px solid var(--border-subtle)', background: '#ffffff', color: '#dc2626', cursor: 'pointer' }}
                                  title="Hapus Akun"
                                >
                                  <Trash2 size={15} />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginTop: '1.5rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border-subtle)' }}>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  Menampilkan baris ke-<strong>{(page - 1) * pageSize + 1}</strong> sampai <strong>{Math.min(page * pageSize, activeList.length)}</strong> dari total <strong>{activeList.length}</strong> data
                </div>

                <div style={{ display: 'inline-flex', gap: '0.4rem', alignItems: 'center' }}>
                  <button
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="btn btn-outline btn-sm"
                    style={{ padding: '0.4rem 0.75rem', opacity: page === 1 ? 0.5 : 1 }}
                  >
                    <ChevronLeft size={16} />
                    <span>Sebelumnya</span>
                  </button>

                  <span style={{ fontSize: '0.85rem', fontWeight: 600, padding: '0 0.5rem', color: 'var(--usu-green-dark)' }}>
                    Halaman {page} dari {totalPages}
                  </span>

                  <button
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="btn btn-outline btn-sm"
                    style={{ padding: '0.4rem 0.75rem', opacity: page === totalPages ? 0.5 : 1 }}
                  >
                    <span>Selanjutnya</span>
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Universal Dynamic Form Modal (Create / Edit) */}
      <ModalForm
        isOpen={modalOpen}
        type={modalType}
        initialData={editingItem}
        lockedProdi={isPegawai ? pegawaiProdi : null}
        onClose={() => setModalOpen(false)}
        onSubmit={handleFormSubmit}
        isLoading={isSubmitting}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteConfirmOpen}
        title="Hapus Data"
        message="Apakah Anda yakin ingin menghapus data ini dari sistem basis data? Tindakan ini tidak dapat dibatalkan."
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteConfirmOpen(false)}
        isLoading={isSubmitting}
      />

      {/* Reset & Reseed Database Confirmation */}
      <ConfirmModal
        isOpen={resetConfirmOpen}
        title="Sinkronisasi Ulang Basis Data"
        message="Tindakan ini akan menyinkronkan ulang data dengan dataset resmi Fakultas Vokasi USU (penerima beasiswa, capaian prestasi, dan tracer study). Lanjutkan?"
        confirmText="Sinkronkan Data Sekarang"
        onConfirm={handleResetDatabase}
        onCancel={() => setResetConfirmOpen(false)}
        isLoading={isSubmitting}
      />

      {/* Excel Bulk Import Modal */}
      <ExcelImportModal
        isOpen={excelImportOpen}
        type={activeTab}
        onClose={() => setExcelImportOpen(false)}
        onSuccess={(msg) => {
          setToast({ message: msg, type: 'success' });
          fetchAllData();
        }}
      />

      {/* Surat Generator Modal (10 Word Templates) */}
      <SuratGeneratorModal
        isOpen={suratGeneratorOpen}
        onClose={() => setSuratGeneratorOpen(false)}
      />
    </div>
  );
}
