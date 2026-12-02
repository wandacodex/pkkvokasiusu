'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import {
  PIMPINAN_BIDANG,
  STAF_BIDANG,
  STAF_PROGRAM_STUDI,
  FOTO_BERSAMA_BIDANG
} from '@/src/lib/strukturOrganisasiData';
import styles from './struktur.module.css';
import UsuMotion from '@/src/components/UsuMotion';

const FILTERS = [
  { id: 'semua', label: 'Semua Struktur', count: PIMPINAN_BIDANG.length + STAF_BIDANG.length + STAF_PROGRAM_STUDI.length },
  { id: 'pimpinan', label: 'Pimpinan & Manajer', count: PIMPINAN_BIDANG.length },
  { id: 'staf-bidang', label: 'Staf Bidang PKK', count: STAF_BIDANG.length },
  { id: 'staf-prodi', label: 'Staf Program Studi', count: STAF_PROGRAM_STUDI.length }
];
const JENJANG = ['D3', 'D4'];

function PersonCard({ person, priority = false }) {
  const [photoFailed, setPhotoFailed] = useState(false);
  const initials = person.nama.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join('').toUpperCase();
  const role = person.peran || (person.prodi ? 'Staf Program Studi' : 'Staf Bidang PKK');

  return (
    <article className={styles.person} data-level={person.tingkat}>
      <div className={styles.personCopy}>
        <p className={styles.role}>{role}</p>
        <p className={styles.name}><strong>{person.nama}</strong></p>
        {(person.peran || person.prodi) && (
          <p className={styles.assignment}>{person.prodi || person.jabatan}</p>
        )}
        {person.deskripsi && (
          <details className={styles.duties}>
            <summary>Rincian tugas</summary>
            <p>{person.deskripsi}</p>
          </details>
        )}
      </div>
      <div className={styles.portrait}>
        {person.fotoUrl && !photoFailed ? (
          <Image
            src={person.fotoUrl}
            alt=""
            fill
            sizes={person.peran ? '(max-width: 600px) 33vw, 175px' : '(max-width: 450px) 29vw, 120px'}
            priority={priority}
            className={styles.portraitImage}
            onError={() => setPhotoFailed(true)}
          />
        ) : (
          <span className={styles.initials} aria-hidden="true">{initials}</span>
        )}
      </div>
    </article>
  );
}

function PeopleList({ people, rail = false }) {
  return (
    <ul className={rail ? styles.peopleRail : styles.resultsList} role="list">
      {people.map(person => (
        <li key={person.id}>
          <PersonCard person={person} />
        </li>
      ))}
    </ul>
  );
}

function StudyGroups({ groups, rail = false }) {
  return (
    <div className={styles.studyGroups} data-single={groups.length === 1} data-rail={rail}>
      {groups.map(({ jenjang, people }) => (
        <section className={styles.studyGroup} key={jenjang} data-jenjang={jenjang}>
          <h3 className={styles.studyHeading}>{jenjang}<UsuMotion variant="pixel-sec2" /></h3>
          <PeopleList people={people} rail={rail} />
        </section>
      ))}
    </div>
  );
}

function OrganizationChart({ studyGroups }) {
  const [wakilDekan, manajer] = PIMPINAN_BIDANG;

  return (
    <ul className={styles.tree} role="list" aria-label="Bagan struktur organisasi">
      <li>
        <div className={styles.leader}>
          <PersonCard person={wakilDekan} priority />
        </div>
        <ul className={styles.reports} role="list">
          <li>
            <div className={styles.leader}>
              <PersonCard person={manajer} />
            </div>
            <ul className={styles.branches} role="list">
              <li className={styles.branch}>
                <section>
                  <h2 className={styles.branchHeading}>Staf Bidang PKK<UsuMotion variant="flower-sec2" /></h2>
                  <PeopleList people={STAF_BIDANG} rail />
                </section>
              </li>
              <li className={styles.branch}>
                <section>
                  <h2 className={styles.branchHeading}>Staf Program Studi<UsuMotion variant="stripe-pri" /></h2>
                  <StudyGroups groups={studyGroups} rail />
                </section>
              </li>
            </ul>
          </li>
        </ul>
      </li>
    </ul>
  );
}

function GroupPhotoGallery() {
  const { judul, keterangan, fotoUrls } = FOTO_BERSAMA_BIDANG;
  const viewport = useRef(null);
  const [activePhoto, setActivePhoto] = useState(0);
  const photoCount = fotoUrls.length;

  function showPhoto(index) {
    viewport.current.scrollTo({ left: index * viewport.current.clientWidth });
  }

  function updateActivePhoto(event) {
    const { scrollLeft, clientWidth } = event.currentTarget;
    if (clientWidth) {
      const index = Math.round(scrollLeft / clientWidth);
      setActivePhoto(Math.min(photoCount - 1, Math.max(0, index)));
    }
  }

  return (
    <section className={styles.groupPhoto}>
      <h2>{judul}<UsuMotion variant="plusx-sec2" /></h2>
      {photoCount > 0 ? (
        <figure>
          <div
            className={styles.groupSlides}
            ref={viewport}
            onScroll={updateActivePhoto}
            role="group"
            aria-label="Galeri foto bersama"
            tabIndex={0}
          >
            {fotoUrls.map((url, index) => (
              <div className={styles.groupSlide} key={url} aria-hidden={index !== activePhoto}>
                <img
                  src={url}
                  alt={`${judul}, foto ${index + 1}`}
                  width={1920}
                  height={1280}
                  loading="lazy"
                  decoding="async"
                />
              </div>
            ))}
          </div>
          {photoCount > 1 && (
            <div className={styles.groupControls} role="group" aria-label="Kontrol foto bersama">
              <button
                type="button"
                aria-label="Foto sebelumnya"
                onClick={() => showPhoto((activePhoto - 1 + photoCount) % photoCount)}
              >
                <ChevronLeft size={20} aria-hidden="true" />
              </button>
              {fotoUrls.map((url, index) => (
                <button
                  key={url}
                  type="button"
                  aria-label={`Tampilkan foto ${index + 1}`}
                  aria-current={index === activePhoto ? 'true' : undefined}
                  onClick={() => showPhoto(index)}
                >
                  {index + 1}
                </button>
              ))}
              <button
                type="button"
                aria-label="Foto berikutnya"
                onClick={() => showPhoto((activePhoto + 1) % photoCount)}
              >
                <ChevronRight size={20} aria-hidden="true" />
              </button>
              <span className={styles.srOnly} role="status">Foto {activePhoto + 1} dari {photoCount}</span>
            </div>
          )}
          <figcaption>{keterangan}</figcaption>
        </figure>
      ) : (
        <p>Foto bersama belum tersedia.</p>
      )}
    </section>
  );
}

export default function StrukturOrganisasiPage() {
  const [activeTab, setActiveTab] = useState('semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedJenjang, setSelectedJenjang] = useState('Semua');
  const query = searchQuery.trim().toLocaleLowerCase('id');
  const showLeadership = activeTab === 'semua' || activeTab === 'pimpinan';
  const showStaff = activeTab === 'semua' || activeTab === 'staf-bidang';
  const showStudies = activeTab === 'semua' || activeTab === 'staf-prodi';

  const matchesQuery = person =>
    [person.nama, person.jabatan, person.peran, person.prodi]
      .some(value => value?.toLocaleLowerCase('id').includes(query));

  const leaders = showLeadership ? PIMPINAN_BIDANG.filter(matchesQuery) : [];
  const staff = showStaff ? STAF_BIDANG.filter(matchesQuery) : [];
  const studyStaff = showStudies
    ? STAF_PROGRAM_STUDI.filter(person =>
        (selectedJenjang === 'Semua' || person.jenjang === selectedJenjang) && matchesQuery(person))
    : [];
  const studyGroups = JENJANG
    .map(jenjang => ({ jenjang, people: studyStaff.filter(person => person.jenjang === jenjang) }))
    .filter(group => group.people.length > 0);
  const total = leaders.length + staff.length + studyStaff.length;
  const showChart = activeTab === 'semua' && !query;

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <nav className={styles.breadcrumb} aria-label="Jejak halaman">
            <Link href="/">Beranda</Link>
            <ChevronRight size={14} aria-hidden="true" />
            <span aria-current="page">Struktur Organisasi</span>
          </nav>
          <div className={styles.titleBlock}>
            <p className={styles.faculty}>Fakultas Vokasi Universitas Sumatera Utara</p>
            <h1>Struktur Organisasi<UsuMotion variant="flower-ora" size="hero" /></h1>
            <p className={styles.subtitle}>Bidang Pendidikan, Kemahasiswaan, dan Kealumnian</p>
          </div>
        </header>

        <div className={styles.toolbar}>
          <div className={styles.toolbarRow}>
            <div className={styles.filters} role="group" aria-label="Kategori anggota">
              {FILTERS.map(filter => (
                <button
                  key={filter.id}
                  type="button"
                  aria-pressed={activeTab === filter.id}
                  onClick={() => setActiveTab(filter.id)}
                >
                  {filter.label} <span className={styles.count}>{filter.count}</span>
                </button>
              ))}
            </div>
            <label className={styles.search}>
              <span className={styles.srOnly}>Cari nama, jabatan, atau program studi</span>
              <Search size={17} aria-hidden="true" />
              <input
                type="search"
                value={searchQuery}
                onChange={event => setSearchQuery(event.target.value)}
                placeholder="Cari nama, jabatan, atau prodi"
              />
            </label>
          </div>
          {showStudies && (
            <div className={styles.levelFilters} role="group" aria-label="Jenjang program studi">
              <span>Jenjang prodi</span>
              {['Semua', ...JENJANG].map(jenjang => (
                <button
                  key={jenjang}
                  type="button"
                  aria-pressed={selectedJenjang === jenjang}
                  onClick={() => setSelectedJenjang(jenjang)}
                >
                  {jenjang}
                </button>
              ))}
            </div>
          )}
        </div>

        <p role="status" className={total ? styles.srOnly : styles.empty}>
          {total ? `${total} anggota ditampilkan` : 'Tidak ada anggota yang cocok dengan pencarian atau filter.'}
        </p>

        {showChart ? (
          <OrganizationChart studyGroups={studyGroups} />
        ) : (
          <div className={styles.results}>
            {leaders.length > 0 && (
              <section>
                <h2 className={styles.branchHeading}>Pimpinan & Manajer<UsuMotion variant="circle-pri" /></h2>
                <PeopleList people={leaders} />
              </section>
            )}
            {staff.length > 0 && (
              <section>
                <h2 className={styles.branchHeading}>Staf Bidang PKK<UsuMotion variant="flower-sec2" /></h2>
                <PeopleList people={staff} />
              </section>
            )}
            {studyGroups.length > 0 && (
              <section>
                <h2 className={styles.branchHeading}>Staf Program Studi<UsuMotion variant="stripe-pri" /></h2>
                <StudyGroups groups={studyGroups} />
              </section>
            )}
          </div>
        )}

        <GroupPhotoGallery />
      </div>
    </div>
  );
}
