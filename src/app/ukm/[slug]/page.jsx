import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  Users,
  ChevronRight,
  ArrowLeft,
  UserCheck,
  Award,
  ShieldCheck,
  Sparkles,
  Printer,
  Calendar,
  Mail,
  MapPin,
  Clock,
  CheckCircle2,
  ExternalLink,
  BookOpen,
  Share2,
  TrendingUp,
  Cpu,
  Activity,
  Layers,
  Search
} from 'lucide-react';
import { UKM_VOKASI_DATA, getUkmBySlug } from '@/src/lib/ukmData';
import UkmMemberTableClient from './UkmMemberTableClient';
import UsuMotion from '@/src/components/UsuMotion';

export function generateStaticParams() {
  return UKM_VOKASI_DATA.map((ukm) => ({
    slug: ukm.id,
  }));
}

export function generateMetadata({ params }) {
  const ukm = getUkmBySlug(params.slug);
  if (!ukm) {
    return {
      title: 'UKM Tidak Ditemukan | Fakultas Vokasi USU',
    };
  }

  return {
    title: `${ukm.name} - Unit Kegiatan Mahasiswa | Fakultas Vokasi USU`,
    description: ukm.deskripsi,
  };
}

export default function UkmDetailPage({ params }) {
  const { slug } = params;
  const ukm = getUkmBySlug(slug);

  if (!ukm) {
    notFound();
  }

  // Cari UKM lain di kluster yang sama untuk rekomendasi
  const relatedUkm = UKM_VOKASI_DATA.filter(
    (u) => u.klusterKey === ukm.klusterKey && u.id !== ukm.id
  );

  return (
    <div className="ukm-page-container">
      {/* =========================================================================
          SECTION 1: HERO CONTAINER (Persis Desain Resmi USU)
          ========================================================================= */}
      <section className="ukm-hero-banner" aria-label="Detail Unit Kegiatan Mahasiswa">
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
                <Link href="/ukm">Unit Kegiatan Mahasiswa</Link>
              </li>
              <li className="ukm-breadcrumb-separator" aria-hidden="true">/</li>
              <li>
                <span className="ukm-breadcrumb-active">{ukm.name}</span>
              </li>
            </ol>
          </nav>

          {/* Institutional Badges */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
            <span
              style={{
                backgroundColor: 'rgba(255, 198, 0, 0.2)',
                color: 'var(--usu-accent)',
                padding: '0.3rem 0.85rem',
                borderRadius: '999px',
                fontSize: '0.78rem',
                fontWeight: 800,
                border: '1px solid rgba(255, 198, 0, 0.4)',
              }}
            >
              {ukm.kluster}
            </span>
            <span
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.12)',
                color: '#ffffff',
                padding: '0.3rem 0.75rem',
                borderRadius: '999px',
                fontSize: '0.78rem',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
              }}
            >
              <Users size={13} aria-hidden="true" />
              {ukm.totalAnggota} Personil Terdaftar
            </span>
          </div>

          <h1 className="ukm-hero-title">{ukm.name}<UsuMotion variant="flower-ora" size="hero" /></h1>

          <p className="ukm-hero-subtitle">
            {ukm.tagline}
          </p>

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '1.75rem' }}>
            <Link
              href="/ukm"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '0.55rem 1rem',
                backgroundColor: 'rgba(255, 255, 255, 0.15)',
                color: '#ffffff',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                borderRadius: '8px',
                textDecoration: 'none',
                fontSize: '0.84rem',
                fontWeight: 600,
                transition: 'background-color 0.15s ease',
              }}
            >
              <ArrowLeft size={15} aria-hidden="true" />
              <span>Kembali ke Direktori UKM</span>
            </Link>
            <a
              href="#anggota"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '0.55rem 1.15rem',
                backgroundColor: 'var(--usu-accent)',
                color: '#1e293b',
                borderRadius: '8px',
                textDecoration: 'none',
                fontSize: '0.84rem',
                fontWeight: 800,
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              }}
            >
              <Users size={15} aria-hidden="true" />
              <span>Lihat Anggota ({ukm.totalAnggota})</span>
            </a>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 2: DOUBLE-CONTAINER LAYOUT (Sticky Side Nav + Main Content)
          ========================================================================= */}
      <div className="ukm-detail-layout">
        {/* KOLOM KIRI: STICKY SIDEBAR NAVIGATION */}
        <aside className="ukm-detail-sidebar" aria-label="Navigasi Bagian Profil UKM">
          <div className="ukm-nav-header" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', paddingBottom: '0.85rem', marginBottom: '0.85rem', borderBottom: '1px solid #e2e8f0' }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                backgroundColor: 'rgba(0, 105, 55, 0.08)',
                color: 'var(--usu-brand)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Users size={16} aria-hidden="true" />
            </div>
            <div>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--usu-brand)', textTransform: 'uppercase' }}>
                Navigasi Cepat
              </div>
              <div style={{ fontSize: '0.84rem', fontWeight: 800, color: '#1e293b' }}>
                Profil UKM
              </div>
            </div>
          </div>

          <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            <a
              href="#tentang"
              className="ukm-nav-item"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.65rem',
                padding: '0.6rem 0.85rem',
                borderRadius: '8px',
                fontSize: '0.84rem',
                fontWeight: 600,
                color: '#1e293b',
                textDecoration: 'none',
                transition: 'all 0.15s ease',
              }}
            >
              <BookOpen size={15} style={{ color: 'var(--usu-brand)' }} aria-hidden="true" />
              <span>Tentang UKM</span>
            </a>

            <a
              href="#pembina-pimpinan"
              className="ukm-nav-item"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.65rem',
                padding: '0.6rem 0.85rem',
                borderRadius: '8px',
                fontSize: '0.84rem',
                fontWeight: 600,
                color: '#1e293b',
                textDecoration: 'none',
                transition: 'all 0.15s ease',
              }}
            >
              <UserCheck size={15} style={{ color: 'var(--usu-brand)' }} aria-hidden="true" />
              <span>Pembina & BPH</span>
            </a>

            {ukm.divisi && ukm.divisi.length > 0 && (
              <a
                href="#divisi"
                className="ukm-nav-item"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.65rem',
                  padding: '0.6rem 0.85rem',
                  borderRadius: '8px',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  color: '#1e293b',
                  textDecoration: 'none',
                  transition: 'all 0.15s ease',
                }}
              >
                <Layers size={15} style={{ color: 'var(--usu-brand)' }} aria-hidden="true" />
                <span>Divisi Kerja</span>
              </a>
            )}

            <a
              href="#anggota"
              className="ukm-nav-item"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.65rem',
                padding: '0.6rem 0.85rem',
                borderRadius: '8px',
                fontSize: '0.84rem',
                fontWeight: 700,
                color: 'var(--usu-brand)',
                backgroundColor: 'rgba(0, 105, 55, 0.08)',
                textDecoration: 'none',
                transition: 'all 0.15s ease',
              }}
            >
              <Users size={15} aria-hidden="true" />
              <span>Daftar Anggota</span>
            </a>

            <a
              href="#kontak"
              className="ukm-nav-item"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.65rem',
                padding: '0.6rem 0.85rem',
                borderRadius: '8px',
                fontSize: '0.84rem',
                fontWeight: 600,
                color: '#1e293b',
                textDecoration: 'none',
                transition: 'all 0.15s ease',
              }}
            >
              <MapPin size={15} style={{ color: 'var(--usu-brand)' }} aria-hidden="true" />
              <span>Sekretariat</span>
            </a>
          </nav>

          {/* Legalitas Box */}
          <div
            className="ukm-nav-legal"
            style={{
              marginTop: '1.25rem',
              padding: '0.85rem',
              backgroundColor: '#f8fafc',
              borderRadius: '8px',
              border: '1px dashed #cbd5e1',
              fontSize: '0.76rem',
              color: '#64748b',
              lineHeight: 1.5,
            }}
          >
            <div style={{ fontWeight: 700, color: 'var(--usu-brand)', marginBottom: '0.2rem' }}>
              Legalitas Resmi
            </div>
            SK Dekan Fakultas Vokasi Universitas Sumatera Utara tentang Penetapan Pengurus UKM.
          </div>
        </aside>

        {/* KOLOM KANAN: KONTEN LENGKAP & DAFTAR ANGGOTA */}
        <main className="ukm-detail-content">
          {/* 1. SECTION TENTANG UKM */}
          <article id="tentang" className="ukm-section-card" style={{ scrollMarginTop: '100px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(0, 105, 55, 0.08)',
                  color: 'var(--usu-brand)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <BookOpen size={16} aria-hidden="true" />
              </div>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--usu-brand)', margin: 0 }}>
                Tentang {ukm.name}
                <UsuMotion variant="circle-pri" />
              </h2>
            </div>

            <div
              style={{
                backgroundColor: '#f8fafc',
                borderLeft: '4px solid var(--usu-brand)',
                padding: '1rem 1.15rem',
                borderRadius: '0 8px 8px 0',
                marginBottom: '1.25rem',
              }}
            >
              <p
                style={{
                  fontSize: '0.925rem',
                  fontStyle: 'italic',
                  color: '#0c3b2a',
                  margin: 0,
                  lineHeight: 1.6,
                  fontWeight: 600,
                }}
              >
                &ldquo;{ukm.tagline}&rdquo;
              </p>
            </div>

            <p style={{ fontSize: '0.925rem', lineHeight: 1.7, color: '#334155', margin: '0 0 1rem' }}>
              {ukm.deskripsi}
            </p>

            <p style={{ fontSize: '0.925rem', lineHeight: 1.7, color: '#64748b', margin: 0 }}>
              Sebagai wadah kemahasiswaan Fakultas Vokasi Universitas Sumatera Utara, {ukm.name} berfokus pada
              pengembangan keterampilan terapan, kepemimpinan berintegritas, keikutsertaan dalam kompetisi bereputasi,
              serta kontribusi nyata bagi masyarakat dan industri.
            </p>
          </article>

          {/* 2. SECTION PEMBINA & PIMPINAN INTI (BPH) */}
          <section id="pembina-pimpinan" className="ukm-section-card" style={{ scrollMarginTop: '100px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(255, 198, 0, 0.15)',
                  color: '#b45309',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <UserCheck size={16} aria-hidden="true" />
              </div>
              <div>
                <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--usu-brand)', margin: 0 }}>
                  Pembina & Pimpinan Inti
                  <UsuMotion variant="plusx-sec2" />
                </h2>
                <p style={{ fontSize: '0.825rem', color: '#64748b', margin: '2px 0 0' }}>
                  Struktur dewan pembimbing dosen dan badan pengurus harian mahasiswa
                </p>
              </div>
            </div>

            {/* Grid Pembina Dosen */}
            <div style={{ marginBottom: '1.75rem' }}>
              <h3 style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--usu-brand)', textTransform: 'uppercase', marginBottom: '0.65rem' }}>
                Dosen Pembina / Pembimbing
                <UsuMotion variant="stripe-pri" />
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: '0.85rem' }}>
                {ukm.pembimbing.map((p) => (
                  <div
                    key={p.nama}
                    style={{
                      padding: '1rem',
                      backgroundColor: '#f8fafc',
                      borderRadius: '10px',
                      border: '1px solid #e2e8f0',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.85rem',
                    }}
                  >
                    <div
                      style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '50%',
                        backgroundColor: 'rgba(0, 105, 55, 0.08)',
                        color: 'var(--usu-brand)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <UserCheck size={20} aria-hidden="true" />
                    </div>
                    <div>
                      <span
                        style={{
                          fontSize: '0.7rem',
                          fontWeight: 800,
                          color: 'var(--usu-brand)',
                          textTransform: 'uppercase',
                          backgroundColor: '#ffffff',
                          padding: '0.15rem 0.45rem',
                          borderRadius: '4px',
                          border: '1px solid #e2e8f0',
                        }}
                      >
                        {p.jabatan}
                      </span>
                      <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#1e293b', margin: '0.25rem 0 0.15rem' }}>
                        {p.nama}
                      </h4>
                      <div style={{ fontSize: '0.76rem', color: '#64748b' }}>
                        NIP: <strong>{p.idNumber}</strong>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Grid Pimpinan Inti BPH */}
            <div>
              <h3 style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--usu-brand)', textTransform: 'uppercase', marginBottom: '0.65rem' }}>
                Pimpinan Mahasiswa (BPH)
                <UsuMotion variant="flower-sec2" />
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 210px), 1fr))', gap: '0.85rem' }}>
                {/* Ketua */}
                <div
                  style={{
                    padding: '0.95rem 1rem',
                    backgroundColor: '#ffffff',
                    borderRadius: '10px',
                    border: '1.5px solid var(--usu-brand)',
                    boxShadow: '0 2px 6px rgba(0, 105, 55, 0.05)',
                  }}
                >
                  <span
                    style={{
                      fontSize: '0.7rem',
                      fontWeight: 800,
                      color: '#ffffff',
                      backgroundColor: 'var(--usu-brand)',
                      padding: '0.15rem 0.5rem',
                      borderRadius: '4px',
                      display: 'inline-block',
                      marginBottom: '0.4rem',
                    }}
                  >
                    {ukm.pimpinan.ketua?.jabatan || 'Ketua Umum'}
                  </span>
                  <h4 style={{ fontSize: '0.885rem', fontWeight: 700, color: '#1e293b', margin: '0 0 0.2rem' }}>
                    {ukm.pimpinan.ketua?.nama || ukm.allMembers[1]?.nama || '-'}
                  </h4>
                  <div style={{ fontSize: '0.76rem', color: '#64748b' }}>
                    NIM: <strong>{ukm.pimpinan.ketua?.idNumber || ukm.allMembers[1]?.idNumber || '-'}</strong>
                  </div>
                </div>

                {/* Wakil */}
                {ukm.pimpinan.wakil && (
                  <div
                    style={{
                      padding: '0.95rem 1rem',
                      backgroundColor: '#ffffff',
                      borderRadius: '10px',
                      border: '1px solid #e2e8f0',
                    }}
                  >
                    <span
                      style={{
                        fontSize: '0.7rem',
                        fontWeight: 800,
                        color: '#0284c7',
                        backgroundColor: 'rgba(2, 132, 199, 0.1)',
                        padding: '0.15rem 0.5rem',
                        borderRadius: '4px',
                        display: 'inline-block',
                        marginBottom: '0.4rem',
                      }}
                    >
                      {ukm.pimpinan.wakil.jabatan}
                    </span>
                    <h4 style={{ fontSize: '0.885rem', fontWeight: 700, color: '#1e293b', margin: '0 0 0.2rem' }}>
                      {ukm.pimpinan.wakil.nama}
                    </h4>
                    <div style={{ fontSize: '0.76rem', color: '#64748b' }}>
                      NIM: <strong>{ukm.pimpinan.wakil.idNumber}</strong>
                    </div>
                  </div>
                )}

                {/* Sekretaris */}
                {ukm.pimpinan.sekretaris && (
                  <div
                    style={{
                      padding: '0.95rem 1rem',
                      backgroundColor: '#ffffff',
                      borderRadius: '10px',
                      border: '1px solid #e2e8f0',
                    }}
                  >
                    <span
                      style={{
                        fontSize: '0.7rem',
                        fontWeight: 800,
                        color: '#16a34a',
                        backgroundColor: 'rgba(22, 163, 74, 0.1)',
                        padding: '0.15rem 0.5rem',
                        borderRadius: '4px',
                        display: 'inline-block',
                        marginBottom: '0.4rem',
                      }}
                    >
                      {ukm.pimpinan.sekretaris.jabatan}
                    </span>
                    <h4 style={{ fontSize: '0.885rem', fontWeight: 700, color: '#1e293b', margin: '0 0 0.2rem' }}>
                      {ukm.pimpinan.sekretaris.nama}
                    </h4>
                    <div style={{ fontSize: '0.76rem', color: '#64748b' }}>
                      NIM: <strong>{ukm.pimpinan.sekretaris.idNumber}</strong>
                    </div>
                  </div>
                )}

                {/* Bendahara */}
                {ukm.pimpinan.bendahara && (
                  <div
                    style={{
                      padding: '0.95rem 1rem',
                      backgroundColor: '#ffffff',
                      borderRadius: '10px',
                      border: '1px solid #e2e8f0',
                    }}
                  >
                    <span
                      style={{
                        fontSize: '0.7rem',
                        fontWeight: 800,
                        color: '#ca8a04',
                        backgroundColor: 'rgba(202, 138, 4, 0.1)',
                        padding: '0.15rem 0.5rem',
                        borderRadius: '4px',
                        display: 'inline-block',
                        marginBottom: '0.4rem',
                      }}
                    >
                      {ukm.pimpinan.bendahara.jabatan}
                    </span>
                    <h4 style={{ fontSize: '0.885rem', fontWeight: 700, color: '#1e293b', margin: '0 0 0.2rem' }}>
                      {ukm.pimpinan.bendahara.nama}
                    </h4>
                    <div style={{ fontSize: '0.76rem', color: '#64748b' }}>
                      NIM: <strong>{ukm.pimpinan.bendahara.idNumber}</strong>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* 3. SECTION DIVISI & PROGRAM KERJA */}
          {ukm.divisi && ukm.divisi.length > 0 && (
            <section id="divisi" className="ukm-section-card" style={{ scrollMarginTop: '100px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(0, 105, 55, 0.08)',
                    color: 'var(--usu-brand)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Layers size={16} aria-hidden="true" />
                </div>
                <div>
                  <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--usu-brand)', margin: 0 }}>
                    Divisi & Bidang Kerja
                    <UsuMotion variant="pixel-sec2" />
                  </h2>
                  <p style={{ fontSize: '0.825rem', color: '#64748b', margin: '2px 0 0' }}>
                    Pembagian bidang kegiatan penugasan anggota
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {ukm.divisi.map((div) => (
                  <div
                    key={div.name}
                    style={{
                      border: '1px solid #e2e8f0',
                      borderRadius: '10px',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        backgroundColor: '#f8fafc',
                        padding: '0.75rem 1rem',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        borderBottom: '1px solid #e2e8f0',
                      }}
                    >
                      <div style={{ fontWeight: 800, color: 'var(--usu-brand)', fontSize: '0.9rem' }}>
                        {div.name}
                      </div>
                      <span
                        style={{
                          fontSize: '0.74rem',
                          fontWeight: 700,
                          backgroundColor: 'rgba(0, 105, 55, 0.08)',
                          color: 'var(--usu-brand)',
                          padding: '0.15rem 0.5rem',
                          borderRadius: '999px',
                        }}
                      >
                        {div.total} Personil
                      </span>
                    </div>
                    <div style={{ padding: '0.85rem' }}>
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
                          gap: '0.55rem',
                        }}
                      >
                        {div.members.map((m) => (
                          <div
                            key={m.nama + m.idNumber}
                            style={{
                              padding: '0.6rem 0.75rem',
                              backgroundColor: '#ffffff',
                              border: '1px solid #e2e8f0',
                              borderRadius: '6px',
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              gap: '0.5rem',
                            }}
                          >
                            <div style={{ minWidth: 0 }}>
                              <div style={{ fontSize: '0.825rem', fontWeight: 600, color: '#1e293b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {m.nama}
                              </div>
                              <div style={{ fontSize: '0.7rem', color: '#64748b' }}>
                                {m.jabatan}
                              </div>
                            </div>
                            <span
                              style={{
                                fontSize: '0.7rem',
                                fontWeight: 700,
                                color: '#0c3b2a',
                                backgroundColor: 'rgba(0, 105, 55, 0.08)',
                                padding: '0.1rem 0.35rem',
                                borderRadius: '4px',
                                fontFamily: 'monospace',
                                flexShrink: 0,
                              }}
                            >
                              {m.idNumber}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 4. SECTION DAFTAR SELURUH ANGGOTA */}
          <section id="anggota" className="ukm-section-card" style={{ scrollMarginTop: '100px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(0, 105, 55, 0.08)',
                    color: 'var(--usu-brand)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Users size={16} aria-hidden="true" />
                </div>
                <div>
                  <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--usu-brand)', margin: 0 }}>
                    Daftar Lengkap Anggota
                    <UsuMotion variant="stripe-pri" />
                  </h2>
                  <p style={{ fontSize: '0.825rem', color: '#64748b', margin: '2px 0 0' }}>
                    Daftar {ukm.totalAnggota} sivitas pembimbing dan mahasiswa terdaftar SK
                  </p>
                </div>
              </div>
            </div>

            {/* Client Component: Tabel Anggota dengan Search & Print */}
            <UkmMemberTableClient members={ukm.allMembers} ukmName={ukm.name} />
          </section>

          {/* 5. SECTION INFORMASI KONTAK & SEKRETARIAT */}
          <section id="kontak" className="ukm-section-card" style={{ scrollMarginTop: '100px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(0, 105, 55, 0.08)',
                  color: 'var(--usu-brand)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <MapPin size={16} aria-hidden="true" />
              </div>
              <div>
                <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--usu-brand)', margin: 0 }}>
                  Informasi Kontak & Sekretariat
                  <UsuMotion variant="flower-ora" />
                </h2>
                <p style={{ fontSize: '0.825rem', color: '#64748b', margin: '2px 0 0' }}>
                  Pusat koordinasi kemahasiswaan dan sekretariat resmi
                </p>
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))',
                gap: '1rem',
              }}
            >
              <div
                style={{
                  padding: '1rem',
                  backgroundColor: '#f8fafc',
                  borderRadius: '10px',
                  border: '1px solid #e2e8f0',
                  display: 'flex',
                  gap: '0.75rem',
                }}
              >
                <MapPin size={18} style={{ color: 'var(--usu-brand)', flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
                <div>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--usu-brand)', textTransform: 'uppercase' }}>
                    Alamat Sekretariat
                  </div>
                  <div style={{ fontSize: '0.84rem', color: '#1e293b', marginTop: '0.2rem', lineHeight: 1.5 }}>
                    Gedung Fakultas Vokasi Universitas Sumatera Utara, Jl. Alumni No. 1 Kampus Padang Bulan, Medan 20155
                  </div>
                </div>
              </div>

              <div
                style={{
                  padding: '1rem',
                  backgroundColor: '#f8fafc',
                  borderRadius: '10px',
                  border: '1px solid #e2e8f0',
                  display: 'flex',
                  gap: '0.75rem',
                }}
              >
                <Mail size={18} style={{ color: 'var(--usu-brand)', flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
                <div>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--usu-brand)', textTransform: 'uppercase' }}>
                    Layanan Kemahasiswaan
                  </div>
                  <div style={{ fontSize: '0.84rem', color: '#1e293b', marginTop: '0.2rem' }}>
                    pkk.vokasi@usu.ac.id
                  </div>
                  <div style={{ fontSize: '0.74rem', color: '#64748b', marginTop: '0.15rem' }}>
                    Senin - Jumat (08.00 - 16.00 WIB)
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 7. REKOMENDASI UKM TERKAIT */}
          {relatedUkm.length > 0 && (
            <section
              style={{
                backgroundColor: '#f8fafc',
                borderRadius: '14px',
                border: '1px solid #e2e8f0',
                padding: '1.5rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--usu-brand)', margin: 0 }}>
                  UKM Lainnya di Kluster {ukm.kluster}
                  <UsuMotion variant="circle-pri" />
                </h3>
                <Link href="/ukm" style={{ fontSize: '0.8rem', color: 'var(--usu-brand)', fontWeight: 700, textDecoration: 'none' }}>
                  Lihat Semua UKM →
                </Link>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: '0.85rem' }}>
                {relatedUkm.map((rukm) => (
                  <Link
                    key={rukm.id}
                    href={`/ukm/${rukm.id}`}
                    style={{
                      backgroundColor: '#ffffff',
                      borderRadius: '10px',
                      border: '1px solid #e2e8f0',
                      padding: '0.85rem 1rem',
                      textDecoration: 'none',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      transition: 'transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--usu-brand)', fontWeight: 700, marginBottom: '0.2rem' }}>
                        {rukm.kluster}
                      </div>
                      <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#1e293b', lineHeight: 1.35 }}>
                        {rukm.name}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.3rem' }}>
                        {rukm.totalAnggota} Personil Terdaftar
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.78rem', fontWeight: 700, color: 'var(--usu-brand)', marginTop: '0.65rem' }}>
                      <span>Buka Profil</span>
                      <ChevronRight size={13} aria-hidden="true" />
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
