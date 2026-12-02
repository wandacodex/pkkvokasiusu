import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, ChevronDown, CodeXml, Mail, MapPin } from 'lucide-react';
import { PRODI_LIST } from '@/src/lib/mockData';
import UsuMotion from '@/src/components/UsuMotion';
import styles from './Footer.module.css';

const services = [
  { label: 'Surat mahasiswa', href: '/surat' },
  { label: 'Beasiswa', href: '/beasiswa' },
  { label: 'Prestasi mahasiswa', href: '/prestasi' },
  { label: 'Tracer Study', href: '/tracer-study' },
  { label: 'Kalender akademik', href: '/kalender-akademik' },
  { label: 'Akreditasi', href: '/akreditasi' },
  { label: 'Tutorial layanan', href: '/layanan-pkk' },
  { label: 'Struktur organisasi', href: '/struktur-organisasi' },
];

const portals = [
  { label: 'Fakultas Vokasi', href: 'https://vokasi.usu.ac.id/id' },
  { label: 'Situs utama USU', href: 'https://usu.ac.id/id' },
  { label: 'SATU USU', href: 'https://satu.usu.ac.id' },
  { label: 'Perpustakaan USU', href: 'https://library.usu.ac.id' },
];

const studyPrograms = [
  { title: 'Diploma Tiga (D3)', programs: PRODI_LIST.filter(program => program.startsWith('D3 ')) },
  { title: 'Sarjana Terapan (D4)', programs: PRODI_LIST.filter(program => program.startsWith('D4 ')) },
];

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <div className={styles.directory}>
          <div className={styles.identity}>
            <Link href="/" className={styles.brand}>
              <span className={styles.logo}>
                <Image src="/assets/mainlogo.webp" width={35} height={35} alt="" unoptimized />
              </span>
              <span>
                <strong>Portal PKK Fakultas Vokasi</strong>
                <small>Universitas Sumatera Utara</small>
              </span>
            </Link>

            <address className={styles.contact}>
              <p><MapPin size={15} aria-hidden="true" /> <span>Jl. Bioteknologi No. 2, Kampus USU, Medan 20155</span></p>
              <a href="mailto:vokasi@usu.ac.id"><Mail size={15} aria-hidden="true" /> vokasi@usu.ac.id</a>
            </address>
          </div>

          <nav aria-label="Layanan PKK di footer">
            <h2>Layanan PKK</h2>
            <ul className={styles.services} role="list">
              {services.map(({ label, href }) => (
                <li key={href}><Link href={href}>{label}</Link></li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Portal resmi USU di footer">
            <h2>Portal Resmi USU</h2>
            <ul className={styles.portals} role="list">
              {portals.map(({ label, href }) => (
                <li key={href}>
                  <a href={href} target="_blank" rel="noreferrer">
                    {label} <ArrowUpRight size={13} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <details className={styles.programs}>
          <summary>
            <ChevronDown size={16} className={styles.chevron} aria-hidden="true" />
            {PRODI_LIST.length} Program Studi
            <UsuMotion variant="pixel-sec2" size="small" />
          </summary>
          <div className={styles.programGroups}>
            {studyPrograms.map(({ title, programs }) => (
              <section key={title}>
                <h2>{title} <span>{programs.length}</span></h2>
                <ul role="list">{programs.map(program => <li key={program}>{program}</li>)}</ul>
              </section>
            ))}
          </div>
        </details>

        <div className={styles.bottom}>
          <small>© {new Date().getFullYear()} PKK Fakultas Vokasi USU</small>
          <small className={styles.credit}>
            Dikembangkan &amp; dikelola oleh
            <strong><CodeXml size={15} aria-hidden="true" /> Wanda Codex</strong>
          </small>
        </div>
      </div>
    </footer>
  );
}
