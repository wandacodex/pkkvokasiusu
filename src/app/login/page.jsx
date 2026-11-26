'use client';

import { useState, useEffect } from 'react';
import { signIn, useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  Lock,
  User,
  Calendar,
  LogIn,
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  GraduationCap,
  Building2,
  ShieldCheck,
  Sparkles,
  Info,
  Search,
  ExternalLink
} from 'lucide-react';
import UsuMotion from '@/src/components/UsuMotion';

export default function UnifiedLoginPage() {
  const router = useRouter();
  const { data: session, status } = useSession();

  const [nim, setNim] = useState('');
  const [tanggalLahir, setTanggalLahir] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Live NIM verification preview from direktori.usu.ac.id
  const [nimPreview, setNimPreview] = useState(null);
  const [checkingNim, setCheckingNim] = useState(false);

  // Auto redirect if already authenticated
  useEffect(() => {
    if (status === 'authenticated') {
      const role = session?.user?.role;
      if (role === 'MAHASISWA') {
        router.replace('/mahasiswa/dashboard');
      } else {
        router.replace('/kelola');
      }
    }
  }, [status, session, router]);

  // Check NIM against direktori.usu.ac.id
  const verifyNimOnApi = async (targetNim) => {
    const clean = String(targetNim || '').trim().replace(/\D/g, '');
    if (clean.length < 8) {
      setNimPreview(null);
      return;
    }

    setCheckingNim(true);
    try {
      const res = await fetch(`https://direktori.usu.ac.id/student/search?q=${encodeURIComponent(clean)}`);
      const json = await res.json();
      if (json.data && Array.isArray(json.data) && json.data.length > 0) {
        const match = json.data.find(d => d.nim === clean) || json.data[0];
        setNimPreview({
          name: match.name?.trim(),
          nim: match.nim,
          faculty: match.faculty_name,
          major: match.major_name,
          level: match.education_level,
          status: match.status, // "active" or "graduate"
          photo: match.photo,
          angkatan: '20' + match.nim.substring(0, 2),
        });
      } else {
        setNimPreview(null);
      }
    } catch (err) {
      console.warn('API Direktori check notice:', err);
    } finally {
      setCheckingNim(false);
    }
  };

  const handleNimChange = (e) => {
    const val = e.target.value;
    setNim(val);
    setErrorMsg('');
    const clean = val.replace(/\D/g, '');
    if (clean.length >= 8) {
      verifyNimOnApi(clean);
    } else {
      setNimPreview(null);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const cleanNim = nim.trim().replace(/\D/g, '');
    const cleanDob = tanggalLahir.trim();

    if (!cleanNim || !cleanDob) {
      setErrorMsg('NIM dan Tanggal Lahir wajib diisi.');
      return;
    }

    setIsLoading(true);

    try {
      const res = await signIn('credentials', {
        username: cleanNim,
        password: cleanDob,
        redirect: false,
      });

      if (res?.error) {
        setErrorMsg(res.error || 'NIM atau Tanggal Lahir tidak cocok dengan pangkalan data USU.');
        setIsLoading(false);
        return;
      }

      // Read active session to dispatch by role
      const sessionRes = await fetch('/api/auth/session');
      const sessionData = await sessionRes.json();
      const role = sessionData?.user?.role;
      const userName = sessionData?.user?.name || 'Pengguna';

      if (role === 'MAHASISWA') {
        setSuccessMsg(`Selamat datang, ${userName}! Mengarahkan ke Portal Layanan Mandiri Mahasiswa...`);
        setTimeout(() => {
          router.push('/mahasiswa/dashboard');
          router.refresh();
        }, 600);
      } else if (role === 'PEGAWAI') {
        const prodiName = sessionData?.user?.prodi || 'Program Studi';
        setSuccessMsg(`Selamat datang, ${userName}! Mengarahkan ke Panel Pengelola ${prodiName}...`);
        setTimeout(() => {
          router.push('/kelola');
          router.refresh();
        }, 600);
      } else if (role === 'ADMIN') {
        setSuccessMsg(`Selamat datang, Administrator ${userName}! Mengarahkan ke Panel Kendali Penuh...`);
        setTimeout(() => {
          router.push('/kelola');
          router.refresh();
        }, 600);
      } else {
        setSuccessMsg('Otentikasi berhasil! Mengarahkan...');
        setTimeout(() => {
          router.push('/kelola');
          router.refresh();
        }, 600);
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Terjadi kendala jaringan saat proses autentikasi. Silakan coba kembali.');
      setIsLoading(false);
    }
  };

  const handleFillDemo = (demoNim, demoDob) => {
    setNim(demoNim);
    setTanggalLahir(demoDob);
    setErrorMsg('');
    verifyNimOnApi(demoNim);
  };

  return (
    <div
      style={{
        minHeight: '90vh',
        padding: '3rem 1.25rem 4.5rem',
        background: 'radial-gradient(circle at 50% 10%, rgba(0, 105, 55, 0.08) 0%, rgba(248, 250, 252, 1) 75%)',
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div style={{ maxWidth: '540px', width: '100%', position: 'relative', zIndex: 10 }}>
        {/* Back Link */}
        <Link
          href="/"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.45rem',
            fontSize: '0.86rem',
            color: 'var(--usu-brand)',
            textDecoration: 'none',
            fontWeight: 700,
            marginBottom: '1.25rem',
            padding: '0.4rem 0.75rem',
            borderRadius: '8px',
            backgroundColor: '#ffffff',
            border: '1px solid #e2e8f0',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
          }}
          className="hover:bg-slate-50"
        >
          <ArrowLeft size={16} />
          <span>Kembali ke Beranda Utama</span>
        </Link>

        {/* Main Card */}
        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '20px',
            padding: '2.25rem 2rem',
            boxShadow: '0 12px 35px -8px rgba(0, 105, 55, 0.12), 0 1px 3px rgba(0, 0, 0, 0.04)',
            border: '1px solid #e2e8f0',
          }}
        >
          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
            <div
              style={{
                width: '68px',
                height: '68px',
                margin: '0 auto 1rem',
                borderRadius: '16px',
                backgroundColor: '#f8fafc',
                border: '1px solid #e2e8f0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 8px rgba(0, 105, 55, 0.08)',
                padding: '6px',
              }}
            >
              <Image
                src="/logo-usu.png"
                alt="Logo Universitas Sumatera Utara"
                width={54}
                height={54}
                style={{ objectFit: 'contain' }}
                priority
              />
            </div>

            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                backgroundColor: '#e6f4ea',
                color: 'var(--usu-brand)',
                fontSize: '0.78rem',
                fontWeight: 700,
                padding: '0.25rem 0.75rem',
                borderRadius: '9999px',
                marginBottom: '0.65rem',
                border: '1px solid #b7e1cd',
              }}
            >
              <Sparkles size={13} />
              <span>Otentikasi NIM & Tanggal Lahir (All-in-One)</span>
            </div>

            <h1
              style={{
                fontSize: '1.5rem',
                fontWeight: 800,
                color: '#0f172a',
                lineHeight: 1.25,
                margin: '0 0 0.45rem',
                fontFamily: 'Outfit, sans-serif',
              }}
            >
              Portal Masuk Sivitas Akademika
              <UsuMotion variant="flower-ora" size="hero" />
            </h1>
            <p style={{ fontSize: '0.85rem', color: '#64748b', margin: 0, lineHeight: 1.5 }}>
              Terhubung langsung dengan basis data resmi <strong>direktori.usu.ac.id</strong> untuk Mahasiswa, Pegawai, dan Administrator.
            </p>
          </div>

          {/* Role Rules Info Strip */}
          <div className="usu-role-strip"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '0.45rem',
              backgroundColor: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              padding: '0.65rem 0.5rem',
              marginBottom: '1.5rem',
              textAlign: 'center',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
              <GraduationCap size={16} style={{ color: 'var(--usu-brand)' }} />
              <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#1e293b' }}>Mahasiswa</span>
              <span style={{ fontSize: '0.65rem', color: '#64748b' }}>Hanya Melihat Data</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px', borderLeft: '1px solid #e2e8f0', borderRight: '1px solid #e2e8f0' }}>
              <Building2 size={16} style={{ color: '#0284c7' }} />
              <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#1e293b' }}>Pegawai</span>
              <span style={{ fontSize: '0.65rem', color: '#64748b' }}>Kelola Data Prodi</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
              <ShieldCheck size={16} style={{ color: '#b45309' }} />
              <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#1e293b' }}>Administrator</span>
              <span style={{ fontSize: '0.65rem', color: '#64748b' }}>Kelola Semua & Akun</span>
            </div>
          </div>

          {/* Live NIM Verification Preview Card */}
          {nimPreview && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.85rem',
                backgroundColor: '#f0fdf4',
                border: '1.5px solid #86efac',
                borderRadius: '12px',
                padding: '0.75rem 1rem',
                marginBottom: '1.25rem',
              }}
            >
              {nimPreview.photo ? (
                <img
                  src={nimPreview.photo}
                  alt={nimPreview.name}
                  style={{
                    width: '46px',
                    height: '56px',
                    objectFit: 'cover',
                    borderRadius: '6px',
                    border: '1px solid #bbf7d0',
                    backgroundColor: '#e2e8f0',
                    flexShrink: 0,
                  }}
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              ) : (
                <div
                  style={{
                    width: '46px',
                    height: '56px',
                    borderRadius: '6px',
                    backgroundColor: '#dcfce7',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--usu-brand)',
                    flexShrink: 0,
                  }}
                >
                  <User size={24} />
                </div>
              )}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '2px' }}>
                  <CheckCircle2 size={14} style={{ color: '#16a34a' }} />
                  <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#166534', textTransform: 'uppercase' }}>
                    Terverifikasi di Pangkalan Data USU
                  </span>
                </div>
                <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {nimPreview.name}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#475569' }}>
                  {nimPreview.major} ({nimPreview.level}) • Angkatan {nimPreview.angkatan} •{' '}
                  <span style={{ fontWeight: 600, color: nimPreview.status === 'active' ? '#16a34a' : '#0284c7' }}>
                    {nimPreview.status === 'active' ? 'Mahasiswa Aktif' : 'Alumni'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Error Alert */}
          {errorMsg && (
            <div
              style={{
                backgroundColor: '#fef2f2',
                border: '1px solid #fecaca',
                color: '#b91c1c',
                padding: '0.75rem 1rem',
                borderRadius: '10px',
                fontSize: '0.84rem',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'flex-start',
                gap: '0.55rem',
                marginBottom: '1.25rem',
              }}
            >
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Success Alert */}
          {successMsg && (
            <div
              style={{
                backgroundColor: '#f0fdf4',
                border: '1px solid #bbf7d0',
                color: '#15803d',
                padding: '0.75rem 1rem',
                borderRadius: '10px',
                fontSize: '0.84rem',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: '0.55rem',
                marginBottom: '1.25rem',
              }}
            >
              <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Login Form: NIM & Tanggal Lahir */}
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
            {/* NIM Input */}
            <div>
              <label
                htmlFor="login-nim"
                style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: '#334155', marginBottom: '0.45rem' }}
              >
                Nomor Induk Mahasiswa (NIM)
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  id="login-nim"
                  type="text"
                  value={nim}
                  onChange={handleNimChange}
                  placeholder="Masukkan 8-9 digit NIM resmi USU..."
                  required
                  autoFocus
                  disabled={isLoading}
                  style={{
                    width: '100%',
                    padding: '0.72rem 2.5rem 0.72rem 2.65rem',
                    fontSize: '0.92rem',
                    fontFamily: 'monospace',
                    fontWeight: 700,
                    borderRadius: '10px',
                    border: '1.5px solid #cbd5e1',
                    outline: 'none',
                    boxSizing: 'border-box',
                    backgroundColor: '#ffffff',
                    color: '#0f172a',
                    transition: 'all 0.2s',
                  }}
                  className="focus:border-[#006937]"
                />
                <User
                  size={18}
                  style={{
                    position: 'absolute',
                    left: '0.85rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: '#94a3b8',
                  }}
                />
                {checkingNim && (
                  <div
                    style={{
                      position: 'absolute',
                      right: '0.85rem',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      width: '16px',
                      height: '16px',
                      border: '2px solid #006937',
                      borderTopColor: 'transparent',
                      borderRadius: '50%',
                      animation: 'spin 0.8s linear infinite',
                    }}
                  />
                )}
              </div>
              <div style={{ fontSize: '0.74rem', color: '#64748b', marginTop: '0.35rem' }}>
                * Sistem mencocokkan NIM langsung ke direktori mahasiswa resmi Universitas Sumatera Utara.
              </div>
            </div>

            {/* Tanggal Lahir Input */}
            <div>
              <label
                htmlFor="login-dob"
                style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: '#334155', marginBottom: '0.45rem' }}
              >
                Tanggal Lahir (Sebagai Sandi Keamanan)
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  id="login-dob"
                  type="date"
                  value={tanggalLahir}
                  onChange={(e) => setTanggalLahir(e.target.value)}
                  placeholder="YYYY-MM-DD"
                  required
                  disabled={isLoading}
                  style={{
                    width: '100%',
                    padding: '0.72rem 1rem 0.72rem 2.65rem',
                    fontSize: '0.92rem',
                    borderRadius: '10px',
                    border: '1.5px solid #cbd5e1',
                    outline: 'none',
                    boxSizing: 'border-box',
                    backgroundColor: '#ffffff',
                    color: '#0f172a',
                    transition: 'all 0.2s',
                  }}
                  className="focus:border-[#006937]"
                />
                <Calendar
                  size={18}
                  style={{
                    position: 'absolute',
                    left: '0.85rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: '#94a3b8',
                  }}
                />
              </div>
              <div style={{ fontSize: '0.74rem', color: '#64748b', marginTop: '0.35rem' }}>
                Format: <code style={{ color: 'var(--usu-brand)' }}>YYYY-MM-DD</code> (contoh: 2004-08-15)
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              style={{
                width: '100%',
                padding: '0.85rem 1rem',
                fontSize: '0.95rem',
                fontWeight: 700,
                color: '#ffffff',
                backgroundColor: isLoading ? '#64748b' : '#006937',
                border: 'none',
                borderRadius: '10px',
                cursor: isLoading ? 'not-allowed' : 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.55rem',
                boxShadow: '0 4px 12px rgba(0, 105, 55, 0.25)',
                transition: 'all 0.2s',
                marginTop: '0.35rem',
              }}
              className="hover:bg-[#005028]"
            >
              {isLoading ? (
                <>
                  <div
                    style={{
                      width: '18px',
                      height: '18px',
                      border: '2px solid #ffffff',
                      borderTopColor: 'transparent',
                      borderRadius: '50%',
                      animation: 'spin 0.8s linear infinite',
                    }}
                  />
                  <span>Memverifikasi NIM & Tanggal Lahir...</span>
                </>
              ) : (
                <>
                  <LogIn size={18} />
                  <span>Masuk ke Sistem</span>
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Accounts Helper (Presets) */}
          <div
            style={{
              marginTop: '1.75rem',
              paddingTop: '1.25rem',
              borderTop: '1px solid #f1f5f9',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '0.65rem',
              }}
            >
              <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#475569', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Info size={13} style={{ color: 'var(--usu-brand)' }} />
                <span>Akun Pengujian Demo (Klik untuk Isi Otomatis):<UsuMotion variant="pixel-sec2" size="small" /></span>
              </div>
            </div>

            <div className="usu-inline-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.45rem' }}>
              <button
                type="button"
                onClick={() => handleFillDemo('210502014', '2002-05-17')}
                style={{
                  textAlign: 'left',
                  padding: '0.5rem 0.65rem',
                  borderRadius: '8px',
                  backgroundColor: '#fef3c7',
                  border: '1px solid #fcd34d',
                  cursor: 'pointer',
                  fontSize: '0.74rem',
                  transition: 'all 0.15s',
                }}
                className="hover:bg-amber-100"
                title="Administrator: Wanda Codex (Superadmin, Kelola Semua & Pengguna)"
              >
                <div style={{ fontWeight: 700, color: '#b45309' }}>🛡️ Admin Superadmin</div>
                <div style={{ color: '#78350f', fontSize: '0.68rem', fontFamily: 'monospace' }}>
                  NIM 210502014 • 2002-05-17
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleFillDemo('220100167', '2004-01-15')}
                style={{
                  textAlign: 'left',
                  padding: '0.5rem 0.65rem',
                  borderRadius: '8px',
                  backgroundColor: '#fef3c7',
                  border: '1px solid #fcd34d',
                  cursor: 'pointer',
                  fontSize: '0.74rem',
                  transition: 'all 0.15s',
                }}
                className="hover:bg-amber-100"
                title="Administrator: Adi Tegar Pambudi (Admin PKK Vokasi)"
              >
                <div style={{ fontWeight: 700, color: '#b45309' }}>🛡️ Admin PKK Vokasi</div>
                <div style={{ color: '#78350f', fontSize: '0.68rem', fontFamily: 'monospace' }}>
                  NIM 220100167 • 2004-01-15
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleFillDemo('241751076', '2004-08-15')}
                style={{
                  textAlign: 'left',
                  padding: '0.5rem 0.65rem',
                  borderRadius: '8px',
                  backgroundColor: '#e0f2fe',
                  border: '1px solid #bae6fd',
                  cursor: 'pointer',
                  fontSize: '0.74rem',
                  transition: 'all 0.15s',
                }}
                className="hover:bg-sky-100"
                title="Pegawai: May Yolanda Gowasa (Kelola Data D3 TI)"
              >
                <div style={{ fontWeight: 700, color: '#0284c7' }}>🏢 Pegawai (D3 TI)</div>
                <div style={{ color: '#0369a1', fontSize: '0.68rem', fontFamily: 'monospace' }}>
                  NIM 241751076 • 2004-08-15
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleFillDemo('241705067', '2004-07-20')}
                style={{
                  textAlign: 'left',
                  padding: '0.5rem 0.65rem',
                  borderRadius: '8px',
                  backgroundColor: '#e0f2fe',
                  border: '1px solid #bae6fd',
                  cursor: 'pointer',
                  fontSize: '0.74rem',
                  transition: 'all 0.15s',
                }}
                className="hover:bg-sky-100"
                title="Pegawai: Zasqia Maharani (Kelola Data D4 MBP)"
              >
                <div style={{ fontWeight: 700, color: '#0284c7' }}>🏢 Pegawai (D4 MBP)</div>
                <div style={{ color: '#0369a1', fontSize: '0.68rem', fontFamily: 'monospace' }}>
                  NIM 241705067 • 2004-07-20
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleFillDemo('230501001', '2005-01-15')}
                style={{
                  textAlign: 'left',
                  padding: '0.5rem 0.65rem',
                  borderRadius: '8px',
                  backgroundColor: '#ecfdf5',
                  border: '1px solid #a7f3d0',
                  cursor: 'pointer',
                  fontSize: '0.74rem',
                  transition: 'all 0.15s',
                }}
                className="hover:bg-emerald-100"
                title="Mahasiswa: Sandrina Nasution (Read-Only Portal Mandiri)"
              >
                <div style={{ fontWeight: 700, color: 'var(--usu-brand)' }}>🎓 Mahasiswa (Aktif)</div>
                <div style={{ color: '#047857', fontSize: '0.68rem', fontFamily: 'monospace' }}>
                  NIM 230501001 • 2005-01-15
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleFillDemo('220502045', '2004-06-20')}
                style={{
                  textAlign: 'left',
                  padding: '0.5rem 0.65rem',
                  borderRadius: '8px',
                  backgroundColor: '#ecfdf5',
                  border: '1px solid #a7f3d0',
                  cursor: 'pointer',
                  fontSize: '0.74rem',
                  transition: 'all 0.15s',
                }}
                className="hover:bg-emerald-100"
                title="Mahasiswa: Sergio Sitorus (Read-Only Portal Mandiri)"
              >
                <div style={{ fontWeight: 700, color: 'var(--usu-brand)' }}>🎓 Mahasiswa (Alumni)</div>
                <div style={{ color: '#047857', fontSize: '0.68rem', fontFamily: 'monospace' }}>
                  NIM 220502045 • 2004-06-20
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Footer Note */}
        <div style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.76rem', color: '#94a3b8' }}>
          Sistem Informasi PKK Fakultas Vokasi Universitas Sumatera Utara &copy; {new Date().getFullYear()}
        </div>
      </div>

      <style jsx>{`
        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  );
}
