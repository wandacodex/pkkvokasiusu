'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Search,
  ExternalLink,
  Play,
  FileText,
  Video,
  Layers,
  Sparkles,
  BookOpen,
  HelpCircle,
  X,
  Compass,
  ArrowRight,
  CheckCircle2,
  Share2,
  Clock,
  Filter
} from 'lucide-react';
import { INITIAL_TUTORIAL, TUTORIAL_CATEGORIES } from '@/src/lib/tutorialData';
import UsuMotion from '@/src/components/UsuMotion';

// Custom SVG Icons for authentic YouTube & Google Drive branding
function YouTubeBrandIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="24" height="24" rx="5" fill="#EF4444" />
      <path d="M9.75 8.25V15.75L15.75 12L9.75 8.25Z" fill="white" />
    </svg>
  );
}

function GoogleDriveBrandIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M8.2 3.5L2.5 13.5L5.7 19.1L11.4 9.1L8.2 3.5Z" fill="#0066DA" />
      <path d="M15.8 3.5H8.2L11.4 9.1H19L15.8 3.5Z" fill="#00AC47" />
      <path d="M19 9.1L13.3 19.1H19.7L22.9 13.5L19 9.1Z" fill="#EA4335" />
      <path d="M5.7 19.1L8.9 13.5H21.7L19.7 19.1H5.7Z" fill="#FFBA00" />
    </svg>
  );
}

export default function LayananPkkPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedKategori, setSelectedKategori] = useState('Semua Kategori');
  const [selectedTipe, setSelectedTipe] = useState('all'); // 'all' | 'youtube' | 'drive'

  // Filter tutorials
  const filteredTutorials = useMemo(() => {
    return INITIAL_TUTORIAL.filter((item) => {
      // Filter Kategori
      if (selectedKategori !== 'Semua Kategori' && item.kategori !== selectedKategori) {
        return false;
      }
      // Filter Tipe Media
      if (selectedTipe !== 'all' && item.tipe !== selectedTipe) {
        return false;
      }
      // Filter Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchJudul = item.judul.toLowerCase().includes(q);
        const matchDeskripsi = item.deskripsi.toLowerCase().includes(q);
        const matchKategori = item.kategori.toLowerCase().includes(q);
        const matchSumber = item.sumber.toLowerCase().includes(q);
        const matchTags = item.tags.some((t) => t.toLowerCase().includes(q));
        return matchJudul || matchDeskripsi || matchKategori || matchSumber || matchTags;
      }
      return true;
    });
  }, [searchQuery, selectedKategori, selectedTipe]);

  // Counts for filters
  const countAll = INITIAL_TUTORIAL.length;
  const countYouTube = INITIAL_TUTORIAL.filter((t) => t.tipe === 'youtube').length;
  const countDrive = INITIAL_TUTORIAL.filter((t) => t.tipe === 'drive').length;

  return (
    <div style={{ backgroundColor: '#f8fafc', minHeight: '100vh', paddingBottom: '5rem', fontFamily: 'var(--usu-font)' }}>
      {/* 1. HERO BANNER */}
      <section
        style={{
          background: 'linear-gradient(135deg, var(--usu-brand-deep) 0%, var(--usu-brand) 100%)',
          color: '#ffffff',
          padding: '3.75rem 0 4.25rem',
          borderBottom: '4px solid var(--usu-accent)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Subtle Static Watermark */}
        <div style={{ position: 'absolute', right: '-30px', bottom: '-40px', width: '260px', height: '260px', opacity: 0.08, pointerEvents: 'none' }}>
          <img src="/ornament/circular-tra.svg" alt="" style={{ width: '100%', height: '100%' }} />
        </div>

        <div className="container" style={{ position: 'relative', zIndex: 10 }}>
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', color: '#cbd5e1', marginBottom: '1.25rem' }}>
            <Link href="/" style={{ color: '#e2e8f0', textDecoration: 'none' }}>Beranda</Link>
            <span>/</span>
            <span style={{ color: 'var(--usu-accent)', fontWeight: 600 }}>Layanan PKK</span>
            <span>/</span>
            <span style={{ color: '#ffffff' }}>Tutorial & Panduan</span>
          </nav>

          <div style={{ maxWidth: '820px' }}>
            <div className="title-fill title-fill--dark" style={{ marginBottom: '0.75rem' }}>
              <div className="title-fill__icon">
                <img src="/ornament/flower-sec2.svg" alt="" />
              </div>
              <span className="title-fill__text" style={{ color: '#fef08a' }}>Pusat Panduan & Edukasi Mahasiswa</span>
            </div>

            <h1 style={{ fontSize: 'clamp(2rem, 3.8vw, 2.75rem)', color: '#ffffff', fontWeight: 800, lineHeight: 1.25, marginBottom: '0.85rem' }}>
              Tutorial Layanan PKK Fakultas Vokasi USU
              <UsuMotion variant="burger-sec" size="hero" />
            </h1>

            <p style={{ fontSize: '1.05rem', color: 'rgba(255, 255, 255, 0.9)', lineHeight: 1.65, margin: 0 }}>
              Pusat informasi dan panduan resmi bagi mahasiswa Fakultas Vokasi Universitas Sumatera Utara untuk mengakses berbagai layanan akademik, pengisian tracer study, pelaporan prestasi, hingga fasilitas pembelajaran digital kampus.
            </p>
          </div>
        </div>
      </section>

      {/* 2. STATS & QUICK FILTER BAR */}
      <div className="container" style={{ marginTop: '-1.85rem', position: 'relative', zIndex: 20 }}>
        <div
          className="card usu-filter-panel"
          style={{
            padding: '1.25rem 1.5rem',
            borderRadius: '16px',
            backgroundColor: '#ffffff',
            boxShadow: '0 10px 25px -5px rgba(0, 54, 32, 0.08), 0 8px 10px -6px rgba(0, 54, 32, 0.04)',
            border: '1px solid var(--border-subtle)',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1rem',
          }}
        >
          {/* Media Type Toggles */}
          <div className="usu-control-row" style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-light)', marginRight: '0.25rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Format Media:
            </span>

            <button
              onClick={() => setSelectedTipe('all')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.45rem 0.85rem',
                borderRadius: '8px',
                fontSize: '0.82rem',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.18s ease',
                border: selectedTipe === 'all' ? '1.5px solid var(--usu-green)' : '1px solid #e2e8f0',
                backgroundColor: selectedTipe === 'all' ? 'var(--usu-green)' : '#ffffff',
                color: selectedTipe === 'all' ? '#ffffff' : 'var(--text-main)',
              }}
            >
              <Layers size={14} />
              <span>Semua Format ({countAll})</span>
            </button>

            <button
              onClick={() => setSelectedTipe('youtube')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.45rem 0.85rem',
                borderRadius: '8px',
                fontSize: '0.82rem',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.18s ease',
                border: selectedTipe === 'youtube' ? '1.5px solid #ef4444' : '1px solid #e2e8f0',
                backgroundColor: selectedTipe === 'youtube' ? '#fef2f2' : '#ffffff',
                color: selectedTipe === 'youtube' ? '#b91c1c' : 'var(--text-main)',
              }}
            >
              <YouTubeBrandIcon size={16} />
              <span>Video YouTube ({countYouTube})</span>
            </button>

            <button
              onClick={() => setSelectedTipe('drive')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.45rem 0.85rem',
                borderRadius: '8px',
                fontSize: '0.82rem',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.18s ease',
                border: selectedTipe === 'drive' ? '1.5px solid #0284c7' : '1px solid #e2e8f0',
                backgroundColor: selectedTipe === 'drive' ? '#f0f9ff' : '#ffffff',
                color: selectedTipe === 'drive' ? '#0369a1' : 'var(--text-main)',
              }}
            >
              <GoogleDriveBrandIcon size={16} />
              <span>Dokumen Drive ({countDrive})</span>
            </button>
          </div>

          {/* Quick Counter Badge */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.82rem', color: 'var(--text-light)' }}>
            <span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10b981' }} />
            <span>Menampilkan <strong>{filteredTutorials.length}<UsuMotion variant="flower-sec2" size="small" /></strong> panduan resmi<UsuMotion variant="flower-sec2" size="small" /></span>
          </div>
        </div>
      </div>

      {/* 3. SEARCH & CATEGORY FILTER */}
      <section className="container" style={{ marginTop: '2rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem', marginBottom: '1.5rem' }}>
          {/* Search Box */}
          <div style={{ position: 'relative' }}>
            <Search
              size={18}
              style={{
                position: 'absolute',
                left: '1rem',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-light)',
                pointerEvents: 'none',
              }}
            />
            <input
              type="text"
              placeholder="Cari judul panduan atau layanan (contoh: tracer study, prestasi, karya akhir, eduroam, kelas usu)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '0.85rem 2.85rem 0.85rem 2.85rem',
                borderRadius: '12px',
                border: '1.5px solid #cbd5e1',
                fontSize: '0.95rem',
                backgroundColor: '#ffffff',
                boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
                outline: 'none',
                fontFamily: 'inherit',
                color: 'var(--text-main)',
                transition: 'border-color 0.2s',
              }}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                style={{
                  position: 'absolute',
                  right: '0.85rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--text-light)',
                  padding: '4px',
                }}
                title="Hapus pencarian"
              >
                <X size={16} />
              </button>
            )}
          </div>

          {/* Category Filter Pills */}
          <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', paddingBottom: '0.5rem', scrollbarWidth: 'none' }}>
            {TUTORIAL_CATEGORIES.map((cat) => {
              const isActive = selectedKategori === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedKategori(cat)}
                  style={{
                    padding: '0.45rem 1rem',
                    borderRadius: '999px',
                    fontSize: '0.825rem',
                    fontWeight: isActive ? 700 : 500,
                    whiteSpace: 'nowrap',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    border: isActive ? '1.5px solid var(--usu-green)' : '1px solid #e2e8f0',
                    backgroundColor: isActive ? 'var(--usu-green)' : '#ffffff',
                    color: isActive ? '#ffffff' : '#475569',
                    boxShadow: isActive ? '0 2px 6px rgba(0, 105, 55, 0.25)' : 'none',
                  }}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. TUTORIAL CARDS GRID */}
        {filteredTutorials.length === 0 ? (
          /* Empty Search State */
          <div
            className="card"
            style={{
              padding: '4rem 2rem',
              textAlign: 'center',
              backgroundColor: '#ffffff',
              borderRadius: '16px',
              border: '1px solid #e2e8f0',
              marginTop: '1rem',
            }}
          >
            <div
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                backgroundColor: '#f1f5f9',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#64748b',
                marginBottom: '1rem',
              }}
            >
              <Search size={28} />
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '0.4rem' }}>
              Panduan Tidak Ditemukan
            </h3>
            <p style={{ color: 'var(--text-light)', maxWidth: '480px', margin: '0 auto 1.5rem', fontSize: '0.9rem' }}>
              Tidak ada tutorial atau panduan yang cocok dengan kata kunci &quot;<strong>{searchQuery}</strong>&quot;. Silakan coba kata kunci lain atau bersihkan filter.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedKategori('Semua Kategori');
                setSelectedTipe('all');
              }}
              className="btn btn-primary"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', margin: '0 auto' }}
            >
              <span>Atur Ulang Pencarian</span>
            </button>
          </div>
        ) : (
          /* Card Grid (3 Columns on Desktop, 2 on Tablet, 1 on Mobile) */
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 340px), 1fr))',
              gap: '1.75rem',
            }}
          >
            {filteredTutorials.map((item) => {
              const isYouTube = item.tipe === 'youtube';

              return (
                <article
                  key={item.id}
                  className="card"
                  style={{
                    padding: 0,
                    borderRadius: '16px',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.04)',
                    transition: 'transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-5px)';
                    e.currentTarget.style.boxShadow = '0 12px 28px rgba(0, 105, 55, 0.1)';
                    e.currentTarget.style.borderColor = 'rgba(0, 105, 55, 0.35)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'none';
                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.04)';
                    e.currentTarget.style.borderColor = '#e2e8f0';
                  }}
                >
                  {/* Top Thumbnail Section (Direct External Link) */}
                  <a
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={`Buka tutorial: ${item.judul} (Tab Baru)`}
                    aria-label={`Buka tutorial ${item.judul}`}
                    style={{
                      position: 'relative',
                      width: '100%',
                      height: '190px',
                      backgroundColor: '#0f172a',
                      overflow: 'hidden',
                      display: 'block',
                      textDecoration: 'none',
                    }}
                  >
                    {isYouTube ? (
                      /* YouTube Thumbnail with Play Button */
                      <div style={{ width: '100%', height: '100%', position: 'relative' }}>
                        <img
                          src={item.thumbnail}
                          alt={item.judul}
                          style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.88 }}
                          loading="lazy"
                        />
                        <div
                          style={{
                            position: 'absolute',
                            inset: 0,
                            background: 'linear-gradient(to top, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.1) 100%)',
                          }}
                        />

                        {/* YouTube Brand Badge */}
                        <div
                          style={{
                            position: 'absolute',
                            top: '12px',
                            left: '12px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.35rem',
                            backgroundColor: 'rgba(0, 0, 0, 0.75)',
                            backdropFilter: 'blur(4px)',
                            padding: '0.25rem 0.6rem',
                            borderRadius: '6px',
                            color: '#ffffff',
                            fontSize: '0.72rem',
                            fontWeight: 700,
                          }}
                        >
                          <YouTubeBrandIcon size={14} />
                          <span>YouTube Video</span>
                        </div>

                        {/* Center Play Icon Badge (Direct Link) */}
                        <div
                          style={{
                            position: 'absolute',
                            top: '50%',
                            left: '50%',
                            transform: 'translate(-50%, -50%)',
                            width: '52px',
                            height: '52px',
                            borderRadius: '50%',
                            backgroundColor: 'rgba(239, 68, 68, 0.95)',
                            color: '#ffffff',
                            border: '2px solid rgba(255, 255, 255, 0.8)',
                            boxShadow: '0 4px 16px rgba(239, 68, 68, 0.45)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            transition: 'all 0.2s ease',
                          }}
                        >
                          <Play size={20} style={{ marginLeft: '3px', fill: '#ffffff' }} />
                        </div>
                      </div>
                    ) : (
                      /* Google Drive Document Thumbnail Banner */
                      <div
                        style={{
                          width: '100%',
                          height: '100%',
                          background: 'linear-gradient(135deg, #0c4a6e 0%, #0369a1 50%, #0284c7 100%)',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          position: 'relative',
                          color: '#ffffff',
                          padding: '1.5rem',
                        }}
                      >
                        {/* Google Drive Brand Badge */}
                        <div
                          style={{
                            position: 'absolute',
                            top: '12px',
                            left: '12px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.35rem',
                            backgroundColor: 'rgba(0, 0, 0, 0.35)',
                            backdropFilter: 'blur(4px)',
                            padding: '0.25rem 0.6rem',
                            borderRadius: '6px',
                            color: '#ffffff',
                            fontSize: '0.72rem',
                            fontWeight: 700,
                          }}
                        >
                          <GoogleDriveBrandIcon size={14} />
                          <span>Google Drive Document</span>
                        </div>

                        {/* Document Icon & Pattern */}
                        <div
                          style={{
                            width: '56px',
                            height: '56px',
                            borderRadius: '12px',
                            backgroundColor: 'rgba(255, 255, 255, 0.15)',
                            border: '1.5px solid rgba(255, 255, 255, 0.3)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginBottom: '0.5rem',
                            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                          }}
                        >
                          <FileText size={28} style={{ color: '#ffffff' }} />
                        </div>
                        <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#f0f9ff', letterSpacing: '0.02em' }}>
                          Dokumen Panduan Resmi
                        </span>
                        <span style={{ fontSize: '0.75rem', color: '#bae6fd', marginTop: '2px' }}>
                          Format Berkas Google Drive / PDF
                        </span>
                      </div>
                    )}
                  </a>

                  {/* Body Content */}
                  <div style={{ padding: '1.5rem', flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                    {/* Category Tag */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                      <span
                        style={{
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          padding: '0.25rem 0.65rem',
                          borderRadius: '6px',
                          backgroundColor: isYouTube ? '#fef2f2' : '#f0f9ff',
                          color: isYouTube ? '#b91c1c' : '#0369a1',
                          border: isYouTube ? '1px solid #fecaca' : '1px solid #bae6fd',
                        }}
                      >
                        {item.kategori}
                      </span>

                      <span style={{ fontSize: '0.72rem', color: 'var(--text-light)', fontWeight: 600 }}>
                        {item.durasi}
                      </span>
                    </div>

                    {/* Title */}
                    <h3
                      style={{
                        fontSize: '1.1rem',
                        fontWeight: 800,
                        color: 'var(--usu-green-dark)',
                        lineHeight: 1.4,
                        marginBottom: '0.65rem',
                      }}
                    >
                      {item.judul}
                    </h3>

                    {/* Description */}
                    <p
                      style={{
                        fontSize: '0.86rem',
                        color: 'var(--text-light)',
                        lineHeight: 1.55,
                        marginBottom: '1.25rem',
                        flexGrow: 1,
                      }}
                    >
                      {item.deskripsi}
                    </p>

                    {/* Tags List */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginBottom: '1.25rem' }}>
                      {item.tags.map((tag) => (
                        <span
                          key={tag}
                          style={{
                            fontSize: '0.7rem',
                            color: '#64748b',
                            backgroundColor: '#f1f5f9',
                            padding: '0.15rem 0.5rem',
                            borderRadius: '4px',
                            fontWeight: 500,
                          }}
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Footer Action Bar */}
                  <div
                    style={{
                      padding: '1rem 1.5rem',
                      backgroundColor: '#f8fafc',
                      borderTop: '1px solid #e2e8f0',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.75rem',
                    }}
                  >
                    {/* Source label */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', minWidth: 0 }}>
                      {isYouTube ? <YouTubeBrandIcon size={16} /> : <GoogleDriveBrandIcon size={16} />}
                      <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {isYouTube ? 'YouTube USU' : 'Google Drive'}
                      </span>
                    </div>

                    {/* Main Action Button (Direct Link to Tutorial) */}
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-primary"
                      style={{
                        fontSize: '0.82rem',
                        fontWeight: 700,
                        padding: '0.45rem 1rem',
                        minBlockSize: '2.1rem',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.45rem',
                        textDecoration: 'none',
                        backgroundColor: isYouTube ? '#dc2626' : 'var(--usu-green)',
                        borderColor: isYouTube ? '#dc2626' : 'var(--usu-green)',
                      }}
                      title={`Buka panduan resmi di ${isYouTube ? 'YouTube' : 'Google Drive'} (Tab Baru)`}
                    >
                      <span>Lihat Tutorial</span>
                      <ExternalLink size={14} />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* 5. HELPFUL INFO BANNER (Loket PKK) */}
        <div className="usu-filter-panel"
          style={{
            marginTop: '3.5rem',
            padding: '2rem 2.25rem',
            borderRadius: '16px',
            backgroundColor: '#ffffff',
            border: '1.5px solid #e2e8f0',
            boxShadow: '0 4px 16px rgba(0, 0, 0, 0.04)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1.5rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', maxWidth: '720px' }}>
            <div
              style={{
                width: '54px',
                height: '54px',
                borderRadius: '14px',
                backgroundColor: '#ecfdf5',
                color: 'var(--usu-green)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                border: '1px solid #a7f3d0',
              }}
            >
              <HelpCircle size={28} />
            </div>
            <div>
              <h4 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--usu-green-dark)', margin: '0 0 0.35rem 0' }}>
                Butuh Bantuan atau Panduan Lainnya?
                <UsuMotion variant="flower-tra" />
              </h4>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-light)', margin: 0, lineHeight: 1.55 }}>
                Jika mengalami kendala teknis saat mengakses layanan akademik, tracer study, atau beasiswa, silakan kunjungi <strong>Loket Pelayanan Terpadu PKK Fakultas Vokasi USU</strong> di Gedung Bioteknologi Lt. 1 atau hubungi email resmi <strong>vokasi@usu.ac.id</strong>.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
            <Link
              href="/surat"
              className="btn btn-outline"
              style={{ fontSize: '0.85rem', padding: '0.55rem 1rem' }}
            >
              <FileText size={15} />
              <span>Layanan Surat</span>
            </Link>
            <Link
              href="/tracer-study"
              className="btn btn-primary"
              style={{ fontSize: '0.85rem', padding: '0.55rem 1.15rem' }}
            >
              <span>Tracer Study</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
