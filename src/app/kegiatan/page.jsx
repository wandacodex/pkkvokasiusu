'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import {
  Calendar,
  Search,
  Filter,
  ExternalLink,
  Award,
  BookOpen,
  GraduationCap,
  Sparkles,
  RefreshCw,
  Clock,
  MapPin,
  Building2,
  CheckCircle2,
  Archive,
  ChevronRight,
  Info,
  X,
  Share2
} from 'lucide-react';
import Toast from '@/src/components/Toast';
import UsuMotion from '@/src/components/UsuMotion';

export default function KegiatanPage() {
  const { data: session } = useSession();
  const [kegiatanList, setKegiatanList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedKategori, setSelectedKategori] = useState('Semua');
  const [selectedSumber, setSelectedSumber] = useState('Semua');
  const [selectedTahun, setSelectedTahun] = useState('Semua');
  const [activeTab, setActiveTab] = useState('aktif'); // 'aktif' | 'arsip' | 'semua'

  // Modal Detail
  const [selectedDetail, setSelectedDetail] = useState(null);

  // Toast
  const [toast, setToast] = useState({ message: '', type: 'success' });

  const fetchKegiatan = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/kegiatan');
      const json = await res.json();
      if (json.success) {
        setKegiatanList(json.data || []);
      }
    } catch (err) {
      console.error(err);
      setToast({ message: 'Gagal memuat informasi kegiatan kemahasiswaan.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKegiatan();
  }, []);

  const handleSyncOfficial = async () => {
    try {
      setSyncing(true);
      const res = await fetch('/api/kegiatan/sync', { method: 'POST' });
      const json = await res.json();
      if (json.success) {
        setToast({ message: json.message, type: 'success' });
        fetchKegiatan();
      } else {
        setToast({ message: json.error || 'Gagal sinkronisasi data.', type: 'error' });
      }
    } catch (err) {
      console.error(err);
      setToast({ message: 'Kendala koneksi ke server sinkronisasi.', type: 'error' });
    } finally {
      setSyncing(false);
    }
  };

  // Filter items
  const filteredList = kegiatanList.filter((item) => {
    const matchSearch =
      !searchQuery ||
      item.judul?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.deskripsi?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.penyelenggara?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.lokasi?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchKategori = selectedKategori === 'Semua' || item.kategori === selectedKategori;
    const matchSumber = selectedSumber === 'Semua' || item.sumberId === selectedSumber || item.sumberNama?.includes(selectedSumber);
    const matchTahun = selectedTahun === 'Semua' || String(item.tahun) === String(selectedTahun);

    let matchTab = true;
    if (activeTab === 'aktif') {
      matchTab = item.status === 'Aktif' || !item.isArchived;
    } else if (activeTab === 'arsip') {
      matchTab = item.status === 'Arsip' || item.isArchived;
    }

    return matchSearch && matchKategori && matchSumber && matchTahun && matchTab;
  });

  // Dynamic filter options
  const uniqueKategori = Array.from(new Set(kegiatanList.map((k) => k.kategori))).filter(Boolean);
  const uniqueTahun = Array.from(new Set(kegiatanList.map((k) => k.tahun))).filter(Boolean).sort().reverse();

  // Summary Metrics based on filtered result
  const totalKegiatan = filteredList.length;
  const countKompetisi = filteredList.filter((k) => k.kategori === 'Kompetisi & Perlombaan').length;
  const countPKM = filteredList.filter((k) => k.kategori === 'Program Kreativitas Mahasiswa (PKM)').length;
  const countBeasiswa = filteredList.filter((k) => k.kategori === 'Beasiswa & Bantuan Pendidikan').length;

  return (
    <div style={{ paddingBottom: '5rem' }}>
      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: '', type: 'success' })} />

      {/* Header Banner */}
      <section
        style={{
          background: 'linear-gradient(135deg, #034825 0%, #067f42 65%, #022b16 100%)',
          color: '#ffffff',
          padding: '3.75rem 0 4.25rem',
          borderBottom: '4px solid var(--usu-gold)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div style={{ position: 'absolute', right: '-40px', bottom: '-40px', width: '280px', height: '280px', opacity: 0.08, pointerEvents: 'none' }}>
          <img src="/ornament/circular-tra.svg" alt="" style={{ width: '100%', height: '100%' }} />
        </div>

        <div className="container" style={{ position: 'relative', zIndex: 10 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1.5rem' }}>
            <div style={{ maxWidth: '780px' }}>
              <div className="title-fill title-fill--dark" style={{ marginBottom: '0.75rem' }}>
                <div className="title-fill__icon">
                  <img src="/ornament/flower-sec2.svg" alt="" />
                </div>
                <span className="title-fill__text" style={{ color: '#fef08a' }}>Informasi Resmi Kemahasiswaan USU</span>
              </div>
              <h1 style={{ fontSize: 'clamp(2rem, 3.5vw, 2.6rem)', color: '#ffffff', fontWeight: 800, fontFamily: 'Outfit, sans-serif', marginBottom: '0.75rem' }}>
                Kegiatan, Kompetisi & Agenda Mahasiswa
                <UsuMotion variant="flower-ora" size="hero" />
              </h1>
              <p style={{ fontSize: '1.05rem', color: 'rgba(255, 255, 255, 0.85)', lineHeight: 1.6 }}>
                Integrasi informasi autentik kegiatan, kompetisi kejuaraan, seleksi PKM, penawaran beasiswa, dan sosialisasi resmi yang disinkronkan langsung dari:
                <br />
                <strong>DIRPP USU</strong> (dirpp.usu.ac.id) • <strong>DITMAWALUMNI USU</strong> (ditmawalumni.usu.ac.id) • <strong>DITPLM USU</strong> (ditplm.usu.ac.id)
              </p>
            </div>

            {session && (
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={handleSyncOfficial}
                  disabled={syncing}
                  className="btn btn-gold"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
                >
                  <RefreshCw size={16} className={syncing ? 'spin-anim' : ''} />
                  <span>{syncing ? 'Menyinkronkan...' : 'Sinkronkan Data Resmi'}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* KPI Stats Bar */}
      <div className="container" style={{ marginTop: '-1.75rem', position: 'relative', zIndex: 10 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: '1rem' }}>
          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.25rem' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: 'var(--usu-green-soft)', color: 'var(--usu-green)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Calendar size={24} />
            </div>
            <div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--usu-green-dark)' }}>{totalKegiatan} Kegiatan</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>Total Sesuai Filter</div>
            </div>
          </div>

          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.25rem' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: '#e0f2fe', color: '#0369a1', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Award size={24} />
            </div>
            <div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0369a1' }}>{countKompetisi} Ajang</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>Kompetisi & Lomba</div>
            </div>
          </div>

          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.25rem' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: '#fef3c7', color: '#b45309', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Sparkles size={24} />
            </div>
            <div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#92400e' }}>{countPKM} Program</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>Kreativitas Mahasiswa (PKM)</div>
            </div>
          </div>

          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.25rem' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: '#ecfdf5', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <GraduationCap size={24} />
            </div>
            <div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#065f46' }}>{countBeasiswa} Program</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>Beasiswa & Bantuan</div>
            </div>
          </div>
        </div>
      </div>

      {/* Filter and Tab Section */}
      <div className="container" style={{ marginTop: '2.5rem' }}>
        {/* Status Tab Filter (Aktif vs Arsip) */}
        <div className="usu-control-row" style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.5rem' }}>
          <button
            type="button"
            onClick={() => setActiveTab('aktif')}
            style={{
              padding: '0.55rem 1.15rem',
              borderRadius: '8px',
              fontSize: '0.875rem',
              fontWeight: activeTab === 'aktif' ? 700 : 500,
              backgroundColor: activeTab === 'aktif' ? 'var(--usu-brand)' : 'transparent',
              color: activeTab === 'aktif' ? '#ffffff' : 'var(--text-light)',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <Clock size={15} />
            <span>Kegiatan Aktif & Mendatang</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('arsip')}
            style={{
              padding: '0.55rem 1.15rem',
              borderRadius: '8px',
              fontSize: '0.875rem',
              fontWeight: activeTab === 'arsip' ? 700 : 500,
              backgroundColor: activeTab === 'arsip' ? 'var(--usu-brand)' : 'transparent',
              color: activeTab === 'arsip' ? '#ffffff' : 'var(--text-light)',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <Archive size={15} />
            <span>Arsip Kegiatan (Periode Lalu)</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('semua')}
            style={{
              padding: '0.55rem 1.15rem',
              borderRadius: '8px',
              fontSize: '0.875rem',
              fontWeight: activeTab === 'semua' ? 700 : 500,
              backgroundColor: activeTab === 'semua' ? 'var(--usu-brand)' : 'transparent',
              color: activeTab === 'semua' ? '#ffffff' : 'var(--text-light)',
              border: 'none',
              cursor: 'pointer',
            }}
          >
            <span>Semua Status</span>
          </button>
        </div>

        {/* Filter Controls Card */}
        <div className="card usu-filter-panel" style={{ padding: '1.25rem', marginBottom: '1.75rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '1rem', alignItems: 'center' }}>
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                placeholder="Cari kegiatan, kompetisi, agenda..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-text"
                style={{ paddingLeft: '2.4rem' }}
              />
              <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-light)' }} />
            </div>

            <div>
              <select
                value={selectedKategori}
                onChange={(e) => setSelectedKategori(e.target.value)}
                className="select-input"
              >
                <option value="Semua">Semua Kategori Kegiatan</option>
                {uniqueKategori.map((k) => (
                  <option key={k} value={k}>{k}</option>
                ))}
              </select>
            </div>

            <div>
              <select
                value={selectedSumber}
                onChange={(e) => setSelectedSumber(e.target.value)}
                className="select-input"
              >
                <option value="Semua">Semua Sumber Resmi</option>
                <option value="DIRPP">DIRPP USU (dirpp.usu.ac.id)</option>
                <option value="DITMAWALUMNI">DITMAWALUMNI USU (ditmawalumni.usu.ac.id)</option>
                <option value="DITPLM">DITPLM USU (ditplm.usu.ac.id)</option>
              </select>
            </div>

            <div>
              <select
                value={selectedTahun}
                onChange={(e) => setSelectedTahun(e.target.value)}
                className="select-input"
              >
                <option value="Semua">Semua Tahun</option>
                {uniqueTahun.map((t) => (
                  <option key={t} value={t}>Tahun {t}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Kegiatan Cards Grid */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--usu-brand)' }}>
            <div style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem' }}>Memuat Informasi Kegiatan...</div>
            <p style={{ color: 'var(--text-light)', fontSize: '0.9rem' }}>Menghubungkan ke basis data kemahasiswaan</p>
          </div>
        ) : filteredList.length === 0 ? (
          <div
            className="card"
            style={{
              padding: '3.5rem 1.5rem',
              textAlign: 'center',
              backgroundColor: '#ffffff',
              borderRadius: '16px',
            }}
          >
            <div
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                backgroundColor: '#f1f5f9',
                color: '#94a3b8',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.25rem',
              }}
            >
              <Info size={32} />
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--usu-brand-deep)', marginBottom: '0.5rem' }}>
              Data Tidak Ditemukan
            </h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-light)', maxWidth: '480px', margin: '0 auto 1.5rem' }}>
              Tidak ada kegiatan kemahasiswaan yang sesuai dengan filter atau kata kunci pencarian yang dipilih.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedKategori('Semua');
                setSelectedSumber('Semua');
                setSelectedTahun('Semua');
                setActiveTab('semua');
              }}
              className="btn btn-outline"
            >
              Reset Seluruh Filter
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))', gap: '1.5rem' }}>
            {filteredList.map((item) => {
              const isArchived = item.status === 'Arsip' || item.isArchived;

              return (
                <div
                  key={item.id}
                  className="card"
                  style={{
                    padding: '1.5rem',
                    borderRadius: '16px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '1rem',
                    backgroundColor: '#ffffff',
                    border: '1px solid var(--usu-border)',
                    boxShadow: '0 4px 18px rgba(0, 54, 32, 0.05)',
                    opacity: isArchived ? 0.85 : 1,
                  }}
                >
                  <div>
                    {/* Top Badges */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.85rem' }}>
                      <span
                        style={{
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          backgroundColor: 'var(--usu-surface)',
                          color: 'var(--usu-brand)',
                          padding: '0.2rem 0.6rem',
                          borderRadius: '6px',
                          border: '1px solid var(--usu-border)',
                        }}
                      >
                        {item.kategori}
                      </span>
                      <span
                        style={{
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          backgroundColor: isArchived ? '#f1f5f9' : '#ecfdf5',
                          color: isArchived ? '#64748b' : '#047857',
                          padding: '0.2rem 0.55rem',
                          borderRadius: '6px',
                        }}
                      >
                        {isArchived ? 'Arsip Selesai' : 'Pendaftaran Dibuka'}
                      </span>
                    </div>

                    {/* Judul Kegiatan */}
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--usu-brand-deep)', lineHeight: 1.4, margin: '0 0 0.65rem' }}>
                      {item.judul}
                    </h3>

                    {/* Deskripsi Singkat */}
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-light)', lineHeight: 1.55, margin: '0 0 1rem' }}>
                      {item.deskripsi?.length > 150 ? item.deskripsi.slice(0, 150) + '...' : item.deskripsi}
                    </p>

                    {/* Meta Informasi */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', fontSize: '0.78rem', color: '#475569', marginBottom: '0.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                        <Calendar size={13} style={{ color: 'var(--usu-brand)', flexShrink: 0 }} />
                        <span><strong>Pelaksanaan:</strong> {item.tanggalPelaksanaan}</span>
                      </div>
                      {item.batasPendaftaran && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                          <Clock size={13} style={{ color: '#b45309', flexShrink: 0 }} />
                          <span><strong>Batas Daftar:</strong> {item.batasPendaftaran}</span>
                        </div>
                      )}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                        <Building2 size={13} style={{ color: 'var(--usu-brand)', flexShrink: 0 }} />
                        <span><strong>Penyelenggara:</strong> {item.penyelenggara}</span>
                      </div>
                      {item.lokasi && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                          <MapPin size={13} style={{ color: '#0284c7', flexShrink: 0 }} />
                          <span><strong>Lokasi:</strong> {item.lokasi}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions & Official Source Link */}
                  <div style={{ paddingTop: '0.85rem', borderTop: '1px dashed var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                    <a
                      href={item.sumberUrl}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        color: 'var(--usu-brand)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        textDecoration: 'none',
                      }}
                      title={`Kunjungi ${item.sumberNama}`}
                    >
                      <ExternalLink size={13} />
                      <span>{item.sumberNama || 'Situs Resmi USU'}</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => setSelectedDetail(item)}
                      className="btn btn-outline"
                      style={{ fontSize: '0.78rem', padding: '0.35rem 0.75rem' }}
                    >
                      Detail Info
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal Detail Kegiatan */}
      {selectedDetail && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.25rem',
            zIndex: 1200,
          }}
          onClick={() => setSelectedDetail(null)}
        >
          <div
            style={{
              maxWidth: '650px',
              width: '100%',
              backgroundColor: '#ffffff',
              borderRadius: '20px',
              padding: '2rem',
              maxHeight: '90vh',
              overflowY: 'auto',
              boxShadow: '0 25px 50px rgba(0,0,0,0.25)',
              border: '1px solid var(--border-subtle)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
              <div>
                <span
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    backgroundColor: 'var(--usu-surface)',
                    color: 'var(--usu-brand)',
                    padding: '0.2rem 0.6rem',
                    borderRadius: '6px',
                    border: '1px solid var(--usu-border)',
                  }}
                >
                  {selectedDetail.kategori}
                </span>
                <span style={{ fontSize: '0.75rem', color: '#0284c7', fontWeight: 600, marginLeft: '0.5rem' }}>
                  {selectedDetail.sumberNama}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDetail(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#64748b',
                  padding: '4px',
                }}
              >
                <X size={20} />
              </button>
            </div>

            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--usu-brand-deep)', marginBottom: '1rem', lineHeight: 1.4 }}>
              {selectedDetail.judul}
              <UsuMotion variant="flower-sec2" />
            </h2>

            <div style={{ backgroundColor: '#f8fafc', padding: '1rem', borderRadius: '12px', marginBottom: '1.25rem', fontSize: '0.825rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '0.75rem' }}>
              <div>
                <span style={{ color: 'var(--text-light)' }}>Tanggal Pelaksanaan:</span>
                <div style={{ fontWeight: 700, color: 'var(--usu-brand-deep)' }}>{selectedDetail.tanggalPelaksanaan}</div>
              </div>
              <div>
                <span style={{ color: 'var(--text-light)' }}>Batas Pendaftaran:</span>
                <div style={{ fontWeight: 700, color: '#b45309' }}>{selectedDetail.batasPendaftaran || '-'}</div>
              </div>
              <div>
                <span style={{ color: 'var(--text-light)' }}>Penyelenggara:</span>
                <div style={{ fontWeight: 700, color: '#334155' }}>{selectedDetail.penyelenggara}</div>
              </div>
              <div>
                <span style={{ color: 'var(--text-light)' }}>Lokasi / Media:</span>
                <div style={{ fontWeight: 700, color: '#334155' }}>{selectedDetail.lokasi || 'Kampus Padang Bulan USU'}</div>
              </div>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--usu-brand-deep)', marginBottom: '0.45rem' }}>
                Deskripsi Lengkap Kegiatan:
              </h4>
              <p style={{ fontSize: '0.875rem', color: '#334155', lineHeight: 1.65, whiteSpace: 'pre-wrap' }}>
                {selectedDetail.deskripsi}
              </p>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', paddingTop: '1rem', borderTop: '1px solid var(--border-subtle)' }}>
              <a
                href={selectedDetail.sumberUrl}
                target="_blank"
                rel="noreferrer"
                className="btn btn-primary"
                style={{ fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <span>Buka Tautan Sumber Resmi</span>
                <ExternalLink size={14} />
              </a>
              <button
                type="button"
                onClick={() => setSelectedDetail(null)}
                className="btn btn-outline"
                style={{ fontSize: '0.85rem' }}
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
