'use client';

import { useState, useEffect } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  GraduationCap,
  User,
  FileText,
  Award,
  BookOpen,
  Calendar,
  Sparkles,
  ExternalLink,
  ChevronRight,
  LogOut,
  ShieldAlert,
  CheckCircle2,
  Bell,
  Clock,
  MapPin,
  ArrowRight
} from 'lucide-react';
import { TEMPLATE_SURAT } from '@/src/lib/mockData';
import UsuMotion from '@/src/components/UsuMotion';

export default function MahasiswaDashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [kegiatanList, setKegiatanList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  useEffect(() => {
    async function fetchKegiatan() {
      try {
        const res = await fetch('/api/kegiatan?status=Aktif');
        const json = await res.json();
        if (json.success) {
          setKegiatanList(json.data.slice(0, 4));
        }
      } catch (e) {
        console.error('Failed to load kegiatan:', e);
      } finally {
        setLoading(false);
      }
    }
    fetchKegiatan();
  }, []);

  if (status === 'loading') {
    return (
      <div style={{ minHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', color: 'var(--usu-brand)' }}>
          <div role="status" style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem' }}>
            Memuat Portal Mahasiswa...
            <UsuMotion variant="flower-ora" size="small" />
          </div>
          <p style={{ color: 'var(--text-light)', fontSize: '0.9rem' }}>Menyiapkan data profil dan layanan</p>
        </div>
      </div>
    );
  }

  const user = session?.user || {};

  return (
    <div style={{ paddingBottom: '5rem', backgroundColor: '#f8fafc', minHeight: '90vh' }}>
      {/* Banner Mahasiswa */}
      <section
        style={{
          background: 'linear-gradient(135deg, #034825 0%, #067f42 70%, #022b16 100%)',
          color: '#ffffff',
          padding: '3.5rem 0 4rem',
          borderBottom: '4px solid var(--usu-gold)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div className="container" style={{ position: 'relative', zIndex: 10 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', maxWidth: '780px' }}>
              {user.photo ? (
                <img
                  src={user.photo}
                  alt={user.name || 'Foto Mahasiswa'}
                  style={{
                    width: '76px',
                    height: '92px',
                    objectFit: 'cover',
                    borderRadius: '10px',
                    border: '2px solid rgba(255, 255, 255, 0.4)',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                    backgroundColor: 'rgba(255,255,255,0.1)',
                    flexShrink: 0,
                  }}
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              ) : (
                <div
                  style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '12px',
                    backgroundColor: 'rgba(255, 255, 255, 0.15)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#fef08a',
                    flexShrink: 0,
                  }}
                >
                  <GraduationCap size={32} />
                </div>
              )}
              <div>
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    backgroundColor: 'rgba(255, 255, 255, 0.15)',
                    padding: '0.25rem 0.75rem',
                    borderRadius: '999px',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    color: '#fef08a',
                    marginBottom: '0.5rem',
                  }}
                >
                  <GraduationCap size={15} />
                  <span>Portal Layanan Mahasiswa Vokasi USU</span>
                </div>
                <h1 style={{ fontSize: 'clamp(1.5rem, 2.8vw, 2.1rem)', fontWeight: 800, color: '#ffffff', margin: '0 0 0.35rem' }}>
                  Selamat Datang, {user.name || 'Mahasiswa Vokasi'}
                  <UsuMotion variant="flower-ora" size="hero" />
                </h1>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', fontSize: '0.85rem', color: 'rgba(255, 255, 255, 0.9)' }}>
                  <span>NIM: <strong>{user.nim || user.username || '-'}</strong></span>
                  <span>•</span>
                  <span>Prodi: <strong>{user.prodi || 'Fakultas Vokasi'}</strong></span>
                  {user.angkatan && (
                    <>
                      <span>•</span>
                      <span>Angkatan: <strong>{user.angkatan}</strong></span>
                    </>
                  )}
                  <span>•</span>
                  <span>Status: <strong style={{ color: user.isAlumni ? '#93c5fd' : '#86efac' }}>{user.isAlumni ? 'Alumni' : 'Mahasiswa Aktif'}</strong></span>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <Link href="/surat" className="btn btn-gold">
                <FileText size={16} />
                <span>Ajukan Surat Mandiri</span>
              </Link>
              <button
                onClick={() => signOut({ callbackUrl: '/' })}
                className="btn btn-outline-white"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
              >
                <LogOut size={16} />
                <span>Keluar</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* RBAC Notice for Mahasiswa */}
      <div className="container" style={{ marginTop: '-1.25rem', position: 'relative', zIndex: 20 }}>
        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '14px',
            padding: '1rem 1.5rem',
            border: '1px solid var(--usu-border)',
            boxShadow: '0 4px 16px rgba(0,0,0,0.04)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                backgroundColor: 'rgba(0, 105, 55, 0.1)',
                color: 'var(--usu-brand)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <CheckCircle2 size={20} />
            </div>
            <div>
              <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--usu-brand-deep)' }}>
                Hak Akses Pengguna: Mahasiswa (Hanya Melihat Data)
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-light)' }}>
                Akun mahasiswa terverifikasi pangkalan data resmi USU dengan hak akses melihat informasi direktori beasiswa, rekognisi prestasi, agenda resmi, dan layanan permohonan surat mandiri (Read-Only).
              </div>
            </div>
          </div>
          <span
            style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              backgroundColor: '#ecfdf5',
              color: '#065f46',
              padding: '0.25rem 0.65rem',
              borderRadius: '999px',
              border: '1px solid #a7f3d0',
            }}
          >
            Layanan Mahasiswa Siap Digunakan
          </span>
        </div>
      </div>

      {/* Quick Service Cards */}
      <div className="container" style={{ marginTop: '2.5rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--usu-brand-deep)', marginBottom: '1.25rem' }}>
          Layanan Cepat Mahasiswa
          <UsuMotion variant="plusx-sec2" />
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: '1.25rem' }}>
          {/* Service 1: Surat */}
          <div className="card" style={{ padding: '1.5rem', borderRadius: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '12px',
                  backgroundColor: 'var(--usu-surface)',
                  color: 'var(--usu-brand)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '1rem',
                  border: '1px solid var(--usu-border)',
                }}
              >
                <FileText size={22} />
              </div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--usu-brand-deep)', marginBottom: '0.45rem' }}>
                Layanan Persuratan Mandiri
              </h3>
              <p style={{ fontSize: '0.825rem', color: 'var(--text-light)', lineHeight: 1.5, marginBottom: '1.25rem' }}>
                Isi formulir terstruktur dan unduh dokumen permohonan resmi berformat Word (.docx) secara langsung.
              </p>
            </div>
            <Link href="/surat" className="btn btn-outline" style={{ width: '100%', justifyContent: 'space-between', textDecoration: 'none', fontSize: '0.85rem' }}>
              <span>Buat Permohonan Surat</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          {/* Service 2: Beasiswa */}
          <div className="card" style={{ padding: '1.5rem', borderRadius: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '12px',
                  backgroundColor: 'rgba(255, 198, 0, 0.15)',
                  color: '#b45309',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '1rem',
                  border: '1px solid rgba(255, 198, 0, 0.4)',
                }}
              >
                <GraduationCap size={22} />
              </div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--usu-brand-deep)', marginBottom: '0.45rem' }}>
                Direktori & Status Beasiswa
              </h3>
              <p style={{ fontSize: '0.825rem', color: 'var(--text-light)', lineHeight: 1.5, marginBottom: '1.25rem' }}>
                Pantau skema beasiswa KIP Kuliah, Bank Indonesia, BCA, Djarum, dan mitra pendidikan lainnya.
              </p>
            </div>
            <Link href="/beasiswa" className="btn btn-outline" style={{ width: '100%', justifyContent: 'space-between', textDecoration: 'none', fontSize: '0.85rem' }}>
              <span>Lihat Data Beasiswa</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          {/* Service 3: Kegiatan & Kompetisi */}
          <div className="card" style={{ padding: '1.5rem', borderRadius: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '12px',
                  backgroundColor: '#e0f2fe',
                  color: '#0284c7',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '1rem',
                  border: '1px solid #bae6fd',
                }}
              >
                <Award size={22} />
              </div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--usu-brand-deep)', marginBottom: '0.45rem' }}>
                Kegiatan & Jadwal Kompetisi
              </h3>
              <p style={{ fontSize: '0.825rem', color: 'var(--text-light)', lineHeight: 1.5, marginBottom: '1.25rem' }}>
                Agenda terbaru dari DIRPP, DITMAWALUMNI, dan DITPLM USU: PKM, lomba karya ilmiah, dan pelatihan karier.
              </p>
            </div>
            <Link href="/kegiatan" className="btn btn-outline" style={{ width: '100%', justifyContent: 'space-between', textDecoration: 'none', fontSize: '0.85rem' }}>
              <span>Jelajahi Agenda Kegiatan</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          {/* Service 4: Kalender Akademik */}
          <div className="card" style={{ padding: '1.5rem', borderRadius: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '12px',
                  backgroundColor: '#fef3c7',
                  color: '#92400e',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '1rem',
                  border: '1px solid #fde68a',
                }}
              >
                <Calendar size={22} />
              </div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--usu-brand-deep)', marginBottom: '0.45rem' }}>
                Kalender Akademik Resmi
              </h3>
              <p style={{ fontSize: '0.825rem', color: 'var(--text-light)', lineHeight: 1.5, marginBottom: '1.25rem' }}>
                Jadwal lengkap registrasi mata kuliah, pembayaran UKT, pelaksanaan UTS/UAS, dan yudisium kelulusan.
              </p>
            </div>
            <Link href="/kalender-akademik" className="btn btn-outline" style={{ width: '100%', justifyContent: 'space-between', textDecoration: 'none', fontSize: '0.85rem' }}>
              <span>Buka Kalender Akademik</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        {/* Section Kegiatan Kemahasiswaan Terkini */}
        <div style={{ marginTop: '3rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--usu-brand-deep)', margin: 0 }}>
                Informasi Kegiatan & Kompetisi Terkini
                <UsuMotion variant="stripe-pri" />
              </h2>
              <p style={{ fontSize: '0.825rem', color: 'var(--text-light)', margin: '2px 0 0' }}>
                Bersumber resmi dari DIRPP, DITMAWALUMNI, dan DITPLM Universitas Sumatera Utara
              </p>
            </div>
            <Link href="/kegiatan" style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--usu-brand)', display: 'inline-flex', alignItems: 'center', gap: '4px', textDecoration: 'none' }}>
              <span>Lihat Seluruh Kegiatan ({kegiatanList.length}+)</span>
              <ChevronRight size={15} />
            </Link>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: '1.25rem' }}>
            {kegiatanList.map((keg) => (
              <div
                key={keg.id}
                className="card"
                style={{
                  padding: '1.25rem',
                  borderRadius: '14px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '0.85rem',
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span
                      style={{
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        backgroundColor: 'var(--usu-surface)',
                        color: 'var(--usu-brand)',
                        padding: '0.2rem 0.5rem',
                        borderRadius: '6px',
                        border: '1px solid var(--usu-border)',
                      }}
                    >
                      {keg.kategori}
                    </span>
                    <span style={{ fontSize: '0.72rem', fontWeight: 600, color: '#0284c7' }}>
                      {keg.sumberNama}
                    </span>
                  </div>

                  <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--usu-brand-deep)', lineHeight: 1.4, margin: '0 0 0.4rem' }}>
                    {keg.judul}
                  </h3>

                  <p style={{ fontSize: '0.8rem', color: 'var(--text-light)', lineHeight: 1.5, margin: 0 }}>
                    {keg.deskripsi?.length > 130 ? keg.deskripsi.slice(0, 130) + '...' : keg.deskripsi}
                  </p>
                </div>

                <div style={{ paddingTop: '0.75rem', borderTop: '1px dashed var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem' }}>
                  <div style={{ color: 'var(--text-light)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Calendar size={13} />
                    <span>Batas: {keg.batasPendaftaran || keg.tanggalPelaksanaan}</span>
                  </div>
                  <a
                    href={keg.sumberUrl}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      color: 'var(--usu-brand)',
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '3px',
                      textDecoration: 'none',
                    }}
                  >
                    <span>Sumber Resmi</span>
                    <ExternalLink size={12} />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
