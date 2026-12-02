'use client';

import { useEffect, useState } from 'react';
import { signOut, useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowRight, CalendarDays, CheckCircle2, ExternalLink, FileText, GraduationCap,
  LogOut, Megaphone, NotebookTabs
} from 'lucide-react';
import SectionMotion from '@/src/components/SectionMotion';
import styles from './student.module.css';

const services = [
  { title: 'Surat mahasiswa', description: 'Ajukan surat atau unduh format permohonan.', href: '/surat', icon: FileText, tone: 'green' },
  { title: 'Direktori beasiswa', description: 'Lihat informasi dan riwayat penerima beasiswa.', href: '/beasiswa', icon: GraduationCap, tone: 'gold' },
  { title: 'Kegiatan & kompetisi', description: 'Temukan informasi perlombaan dan kegiatan resmi.', href: '/kegiatan', icon: Megaphone, tone: 'blue' },
  { title: 'Kalender akademik', description: 'Cek jadwal perkuliahan, ujian, dan wisuda.', href: '/kalender-akademik', icon: CalendarDays, tone: 'green' }
];

function StudentProfile({ user }) {
  return (
    <section className={styles.profile} aria-labelledby="student-title">
      <div className={styles.profileContent}>
        <p className={styles.eyebrow}><NotebookTabs size={16} aria-hidden="true" /> Portal Mahasiswa Vokasi</p>
        <h1 id="student-title">Selamat datang, {user.name || 'Mahasiswa Vokasi'}</h1>
        <p>Temukan layanan akademik dan informasi kegiatan yang Anda perlukan selama berkuliah.</p>
        <div className={styles.heroActions}>
          <Link href="/surat" className="usu-button usu-button--primary"><FileText size={16} aria-hidden="true" /> Ajukan surat</Link>
          <button type="button" className="usu-button usu-button--secondary" onClick={() => signOut({ callbackUrl: '/' })}><LogOut size={16} aria-hidden="true" /> Keluar</button>
        </div>
      </div>

      <div className={styles.studentCard}>
        <div className={styles.cardTop}><span>Profil mahasiswa</span><SectionMotion scene="student" size="small" /></div>
        <div className={styles.identity}>
          {user.photo ? <img src={user.photo} alt="" width={64} height={76} /> : <span><GraduationCap size={30} aria-hidden="true" /></span>}
          <div>
            <strong>{user.name || 'Mahasiswa Vokasi'}</strong>
            <span>{user.prodi || 'Fakultas Vokasi'}</span>
          </div>
        </div>
        <dl className={styles.studentMeta}>
          <div><dt>NIM</dt><dd>{user.nim || user.username || '—'}</dd></div>
          {user.angkatan && <div><dt>Angkatan</dt><dd>{user.angkatan}</dd></div>}
          <div><dt>Status</dt><dd>{user.isAlumni ? 'Alumni' : 'Mahasiswa Aktif'}</dd></div>
        </dl>
      </div>
    </section>
  );
}

function StudentEvents({ activities, loading }) {
  return (
    <section className={styles.events} aria-labelledby="student-events-title">
      <header className={styles.sectionHeading}>
        <div><h2 id="student-events-title">Kegiatan & kompetisi</h2><p>Agenda dari sumber resmi USU.</p></div>
        <SectionMotion scene="student-events" />
      </header>

      {loading ? (
        <p role="status" className={styles.empty}>Memuat agenda terbaru…</p>
      ) : activities.length === 0 ? (
        <p className={styles.empty}>Belum ada kegiatan aktif yang ditampilkan.</p>
      ) : (
        <ul className={styles.eventsList} role="list">
          {activities.map(activity => (
            <li key={activity.id}>
              <span className={styles.category}>{activity.kategori}{activity.sumberNama ? ` · ${activity.sumberNama}` : ''}</span>
              <h3>{activity.judul}</h3>
              {activity.deskripsi && <p>{activity.deskripsi.length > 130 ? activity.deskripsi.slice(0, 130) + '…' : activity.deskripsi}</p>}
              <div className={styles.eventMeta}>
                {(activity.batasPendaftaran || activity.tanggalPelaksanaan) && (
                  <span><CalendarDays size={14} aria-hidden="true" /> {activity.batasPendaftaran ? 'Batas pendaftaran' : 'Pelaksanaan'} {activity.batasPendaftaran || activity.tanggalPelaksanaan}</span>
                )}
                {activity.sumberUrl && <a href={activity.sumberUrl} target="_blank" rel="noreferrer">Sumber resmi <ExternalLink size={13} aria-hidden="true" /></a>}
              </div>
            </li>
          ))}
        </ul>
      )}
      <Link href="/kegiatan" className={styles.allEvents}>Lihat semua kegiatan <ArrowRight size={16} aria-hidden="true" /></Link>
    </section>
  );
}

export default function MahasiswaDashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const student = session?.user?.role === 'MAHASISWA';
  const [kegiatanList, setKegiatanList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status !== 'loading' && !student) router.replace('/');
  }, [status, student, router]);

  useEffect(() => {
    if (!student) return;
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
  }, [student]);

  if (status !== 'authenticated' || !student) {
    return (
      <div className={styles.loading} role="status">
        <SectionMotion scene="student" />
        <span>Memuat Portal Mahasiswa…</span>
      </div>
    );
  }

  return (
    <div className={styles.page} data-workspace="student">
      <div className="container">
        <StudentProfile user={session?.user || {}} />

        <div className={styles.content}>
          <div>
            <section className={styles.services} aria-labelledby="student-services-title">
              <header className={styles.sectionHeading}>
                <div><h2 id="student-services-title">Layanan cepat</h2><p>Akses kebutuhan akademik Anda.</p></div>
                <SectionMotion scene="student-services" />
              </header>
              <div className={styles.serviceGrid}>
                {services.map(({ title, description, href, icon: Icon, tone }) => (
                  <Link href={href} key={href} className={styles.service} data-tone={tone}>
                    <span className={styles.serviceIcon}><Icon size={21} aria-hidden="true" /></span>
                    <span><strong>{title}</strong><small>{description}</small></span>
                    <ArrowRight size={17} aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </section>
            <section className={styles.access} aria-labelledby="student-access-title">
              <div><h2 id="student-access-title"><CheckCircle2 size={19} aria-hidden="true" /> Akses akun mahasiswa</h2><p>Akun mahasiswa memiliki akses baca untuk direktori dan agenda. Permohonan surat tersedia melalui layanan mandiri.</p></div>
              <SectionMotion scene="access" size="small" />
            </section>
          </div>

          <StudentEvents activities={kegiatanList} loading={loading} />
        </div>
      </div>
    </div>
  );
}
