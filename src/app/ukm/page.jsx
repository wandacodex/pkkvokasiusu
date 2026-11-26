'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Search,
  LayoutGrid,
  List,
  ChevronRight,
  X,
  ExternalLink,
  Info
} from 'lucide-react';
import { UKM_VOKASI_DATA } from '@/src/lib/ukmData';
import UsuMotion from '@/src/components/UsuMotion';

// Helper mapping nama bidang persis sesuai kategori Ditmawa USU
function getKategoriBidang(ukm) {
  if (ukm.kategoriBidang) return ukm.kategoriBidang;
  switch (ukm.klusterKey) {
    case 'olahraga':
      return 'Bidang Olahraga';
    case 'kebangsaan':
      return 'Bidang Keorganisasian';
    case 'kewirausahaan':
      return 'Bidang Literasi & Kewirausahaan';
    case 'teknologi':
      return 'Bidang Sains dan Teknologi';
    case 'seni-budaya':
      if (ukm.id.includes('tari') || ukm.id.includes('band') || ukm.id.includes('lenscape')) {
        return 'Unit Lembaga Kesenian (ULK)';
      }
      return 'Bidang Seni dan Kebudayaan';
    default:
      return ukm.kluster || 'Bidang Kemahasiswaan';
  }
}

export default function UkmVokasiPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'table'

  // Filter UKM berdasarkan pencarian
  const filteredUkmList = useMemo(() => {
    if (!searchQuery.trim()) return UKM_VOKASI_DATA;
    const q = searchQuery.toLowerCase().trim();

    return UKM_VOKASI_DATA.filter((ukm) => {
      const kategori = getKategoriBidang(ukm).toLowerCase();
      const matchName = ukm.name.toLowerCase().includes(q) || (ukm.singkatan || '').toLowerCase().includes(q);
      const matchKategori = kategori.includes(q) || ukm.kluster.toLowerCase().includes(q);
      const matchTagline = (ukm.tagline || '').toLowerCase().includes(q) || (ukm.deskripsi || '').toLowerCase().includes(q);
      const matchMember = ukm.allMembers && ukm.allMembers.some(
        (m) =>
          m.nama.toLowerCase().includes(q) ||
          m.idNumber.toLowerCase().includes(q) ||
          m.jabatan.toLowerCase().includes(q)
      );

      return matchName || matchKategori || matchTagline || matchMember;
    });
  }, [searchQuery]);

  return (
    <div className="ukm-page-container">
      {/* =========================================================================
          SECTION 1: HERO INTRO (Ditmawalumni USU Official)
          ========================================================================= */}
      <section className="ukm-hero-banner" aria-label="Header Unit Kegiatan Mahasiswa">
        <div className="ukm-hero-bg" aria-hidden="true" />
        <div className="ukm-hero-overlay" aria-hidden="true" />

        <div className="ukm-hero-content">
          {/* Breadcrumb Navigation */}
          <nav aria-label="Breadcrumb">
            <ol className="ukm-breadcrumb">
              <li>
                <Link href="/">Beranda</Link>
              </li>
              <li className="ukm-breadcrumb-separator" aria-hidden="true">/</li>
              <li>
                <span style={{ color: 'rgba(255, 255, 255, 0.8)' }}>Kemahasiswaan</span>
              </li>
              <li className="ukm-breadcrumb-separator" aria-hidden="true">/</li>
              <li>
                <span className="ukm-breadcrumb-active">Unit Kegiatan Mahasiswa</span>
              </li>
            </ol>
          </nav>

          <h1 className="ukm-hero-title">Unit Kegiatan Mahasiswa<UsuMotion variant="flower-sec2" size="hero" /></h1>
          <p className="ukm-hero-subtitle">
            Wadah aktivitas kemahasiswaan luar kelas untuk mengembangkan minat, bakat dan keahlian tertentu
          </p>
        </div>
      </section>

      {/* =========================================================================
          SECTION 2: DIREKTORI DAFTAR BIDANG UKM FAKULTAS VOKASI USU
          ========================================================================= */}
      <section className="ukm-directory-section" aria-label="Daftar Bidang UKM Fakultas Vokasi USU">
        {/* Judul Halaman Ditengah */}
        <div className="ukm-directory-header">
          <h2 className="ukm-directory-heading">Daftar Bidang UKM Fakultas Vokasi USU<UsuMotion variant="pixel-sec2" /></h2>
        </div>

        {/* Toolbar: Search Bar di Kiri, Toggle Grid/Tabel di Kanan */}
        <div className="ukm-toolbar">
          {/* Kolom Pencarian */}
          <div className="ukm-search-wrapper">
            <span className="ukm-search-icon" aria-hidden="true">
              <Search size={18} />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari Unit Kegiatan Mahasiswa..."
              className="ukm-search-input"
              aria-label="Cari Unit Kegiatan Mahasiswa"
              autoComplete="off"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="ukm-search-clear"
                aria-label="Bersihkan pencarian"
              >
                <X size={16} />
              </button>
            )}
          </div>

          {/* Toggle View: Grid / Tabel */}
          <div className="ukm-view-toggle" role="group" aria-label="Pilihan Tampilan UKM">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`ukm-view-btn ${viewMode === 'grid' ? 'is-active' : ''}`}
              aria-label="Tampilan Grid"
              title="Tampilan Grid"
            >
              <LayoutGrid size={16} aria-hidden="true" />
              <span>Grid</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`ukm-view-btn ${viewMode === 'table' ? 'is-active' : ''}`}
              aria-label="Tampilan Tabel"
              title="Tampilan Tabel"
            >
              <List size={16} aria-hidden="true" />
              <span>Tabel</span>
            </button>
          </div>
        </div>

        {/* =========================================================================
            SECTION 4: KONTEN KARTU UKM (PERSIS SESUAI SCREENSHOT)
            ========================================================================= */}
        {filteredUkmList.length === 0 ? (
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '12px',
              padding: '3rem 1.5rem',
              textAlign: 'center',
              border: '1px solid #e2e8f0',
              marginTop: '1rem',
            }}
          >
            <Info size={36} style={{ color: '#006937', margin: '0 auto 0.75rem' }} />
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#1e293b', margin: '0 0 0.5rem' }}>
              Unit Kegiatan Mahasiswa Tidak Ditemukan
            </h3>
            <p style={{ color: '#64748b', fontSize: '0.875rem', maxWidth: '420px', margin: '0 auto 1.25rem' }}>
              Tidak ada UKM yang cocok dengan pencarian &ldquo;{searchQuery}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              style={{
                backgroundColor: '#006937',
                color: '#ffffff',
                border: 'none',
                padding: '0.5rem 1.25rem',
                borderRadius: '8px',
                fontSize: '0.84rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Tampilkan Semua UKM
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          /* ===== TAMPILAN GRID 3 KOLOM: Persis Sesuai Screenshot Ditmawa ===== */
          <div className="ukm-cards-grid">
            {filteredUkmList.map((ukm) => {
              const kategori = getKategoriBidang(ukm);
              return (
                <Link
                  key={ukm.id}
                  href={`/ukm/${ukm.id}`}
                  className="ukm-card"
                  title={`Lihat detail ${ukm.name}`}
                >
                  <p className="ukm-card__title">{ukm.name}</p>
                  <p className="ukm-card__category">{kategori}</p>
                </Link>
              );
            })}
          </div>
        ) : (
          /* ===== TAMPILAN TABEL: Persis Struktur Ditmawa USU ===== */
          <div className="ukm-table-card">
            <div role="region" aria-label="Daftar Unit Kegiatan Mahasiswa" tabIndex={0} className="ukm-table-scroll">
              <table className="ukm-table">
                <thead>
                  <tr>
                    <th scope="col" style={{ width: '48px', textAlign: 'center' }}>No</th>
                    <th scope="col">Nama Unit Kegiatan Mahasiswa</th>
                    <th scope="col">Bidang</th>
                    <th scope="col">Pembina & Pimpinan</th>
                    <th scope="col" style={{ textAlign: 'center', width: '130px' }}>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUkmList.map((ukm, idx) => {
                    const kategori = getKategoriBidang(ukm);
                    return (
                      <tr key={ukm.id}>
                        <td style={{ textAlign: 'center', fontWeight: 600, color: '#94a3b8' }}>
                          {idx + 1}
                        </td>
                        <td>
                          <Link href={`/ukm/${ukm.id}`} className="ukm-table-name">
                            {ukm.name}
                          </Link>
                          {ukm.singkatan && ukm.singkatan !== ukm.name && (
                            <div style={{ fontSize: '0.76rem', color: '#64748b', marginTop: '2px' }}>
                              ({ukm.singkatan})
                            </div>
                          )}
                        </td>
                        <td>
                          <span className="ukm-card__category" style={{ margin: 0 }}>
                            {kategori}
                          </span>
                        </td>
                        <td>
                          <div style={{ fontSize: '0.825rem', fontWeight: 700, color: '#1e293b' }}>
                            {ukm.pembimbing[0]?.nama || '-'}
                          </div>
                          <div style={{ fontSize: '0.74rem', color: '#64748b' }}>
                            Ketua: {ukm.pimpinan?.ketua?.nama || '-'}
                          </div>
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <Link href={`/ukm/${ukm.id}`} className="ukm-table-btn">
                            <span>Lihat Profil</span>
                            <ChevronRight size={13} aria-hidden="true" />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
