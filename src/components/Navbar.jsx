'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import {
  ArrowUpRight, Award, BookOpen, Briefcase, Building2, Calendar, ChevronDown,
  Clock, Database, FileText, GraduationCap, LogIn, LogOut, Newspaper,
  PlayCircle, ShieldCheck, Users
} from 'lucide-react';
import UsuMotion from './UsuMotion';
import navigationMotion from './usu-navigation-motion.json';
import styles from './Navbar.module.css';

const NAV_ITEMS = [
  {
    type: 'link',
    name: 'Tentang PKK',
    href: '/',
    icon: Building2,
  },
  {
    type: 'link',
    name: 'Struktur Organisasi',
    href: '/struktur-organisasi',
    icon: Users,
  },
  {
    type: 'dropdown',
    id: 'pendidikan',
    name: 'Pendidikan',
    icon: BookOpen,
    matchPrefixes: ['/surat', '/kalender-akademik', '/akreditasi'],
    items: [
      {
        name: 'Surat Permohonan',
        href: '/surat',
        icon: FileText,
        description: '19 template surat permohonan resmi format Word (.docx)',
      },
      {
        name: 'Kalender Akademik',
        href: '/kalender-akademik',
        icon: Calendar,
        description: 'Jadwal operasional, perkuliahan, dan agenda resmi USU',
      },
      {
        name: 'Sertifikat Akreditasi',
        href: '/akreditasi',
        icon: ShieldCheck,
        description: 'Status & salinan SK akreditasi resmi 21 prodi Vokasi',
      },
    ],
  },
  {
    type: 'dropdown',
    id: 'kemahasiswaan',
    name: 'Kemahasiswaan',
    icon: GraduationCap,
    matchPrefixes: ['/beasiswa', '/prestasi', '/kegiatan', '/berita', '/ukm'],
    items: [
      {
        name: 'Unit Kegiatan Mahasiswa (UKM)',
        href: '/ukm',
        icon: Users,
        description: 'Direktori 13 UKM resmi Vokasi USU lintas 5 kluster minat & bakat',
      },
      {
        name: 'Data Beasiswa',
        href: '/beasiswa',
        icon: GraduationCap,
        description: 'Direktori & rekapitulasi data 3.645+ penerima beasiswa',
      },
      {
        name: 'Data Prestasi',
        href: '/prestasi',
        icon: Award,
        description: 'Koleksi torehan prestasi mahasiswa terverifikasi',
      },
      {
        name: 'Kegiatan & Jadwal',
        href: '/kegiatan',
        icon: Calendar,
        description: 'Kompetisi, PKM & agenda resmi DIRPP, Ditmawa, DitPLM',
      },
      {
        name: 'Warta & Berita Vokasi',
        href: '/berita',
        icon: Newspaper,
        description: 'Berita resmi Fakultas Vokasi (480+) & USU Pusat (2.139+)',
      },
      {
        name: 'Tutorial Layanan PKK',
        href: '/layanan-pkk',
        icon: PlayCircle,
        description: 'Pusat panduan resmi tracer study, eduroam, kelas & karya akhir USU',
      },
    ],
  },
  {
    type: 'dropdown',
    id: 'kealumnian',
    name: 'Kealumnian',
    icon: Briefcase,
    matchPrefixes: ['/tracer-study', '/alumni'],
    items: [
      {
        name: 'Tracer Study',
        href: '/tracer-study',
        icon: Briefcase,
        description: 'Visualisasi grafik status transisi karir lulusan vokasi',
      },
      {
        name: 'Jumlah Alumni',
        href: '/tracer-study#jumlah-alumni',
        icon: Users,
        description: 'Data resmi 3.017 wisudawan & alumni per prodi (2022-2026)',
      },
    ],
  },
  {
    type: 'link',
    name: 'Layanan PKK',
    href: '/layanan-pkk',
    icon: PlayCircle,
  },
];

const EXTERNAL_LINKS = [
  { name: 'Fakultas Vokasi', href: 'https://vokasi.usu.ac.id' },
  { name: 'SIA USU', href: 'https://sia.usu.ac.id' },
  { name: 'Satu Data', href: 'https://satudata.usu.ac.id' }
];

function sectionIsActive(item, pathname) {
  if (item.href === '/layanan-pkk' && pathname === '/tutorial') return true;
  if (item.type === 'link') return pathname === item.href;
  return item.matchPrefixes.some(prefix => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

function ExternalLinks() {
  return EXTERNAL_LINKS.map(({ name, href }) => (
    <a key={href} href={href} target="_blank" rel="noopener noreferrer">
      {name}<ArrowUpRight size={13} aria-hidden="true" />
    </a>
  ));
}

function AccountActions({ user, onNavigate }) {
  const student = user?.role === 'MAHASISWA';
  const accountLink = student ? '/mahasiswa/dashboard' : '/kelola';
  const accountLabel = student ? 'Portal Mahasiswa' : user?.role === 'ADMIN' ? 'Panel Admin' : 'Panel Prodi';
  const AccountIcon = student ? GraduationCap : Database;

  return (
    <>
      <Link href="/surat" className={styles.secondary} onClick={onNavigate}>
        <FileText size={16} aria-hidden="true" />Ajukan Surat
      </Link>
      {user ? (
        <>
          <Link href={accountLink} className={styles.primary} onClick={onNavigate}
            title={user.prodi ? `${accountLabel} · ${user.prodi}` : accountLabel}>
            <AccountIcon size={16} aria-hidden="true" />{accountLabel}
          </Link>
          <button className={styles.signOut} type="button" aria-label="Keluar akun"
            title={user.name ? `Keluar dari akun ${user.name}` : 'Keluar akun'}
            onClick={() => {
              onNavigate();
              signOut({ callbackUrl: '/' });
            }}>
            <LogOut size={17} aria-hidden="true" /><span>Keluar</span>
          </button>
        </>
      ) : (
        <Link href="/login" className={styles.primary} onClick={onNavigate}>
          <LogIn size={16} aria-hidden="true" />Masuk
        </Link>
      )}
    </>
  );
}

function SubLinks({ items, pathname, onNavigate }) {
  return items.map(({ name, href, icon: Icon, description }) => (
    <Link key={href} href={href} aria-current={pathname === href ? 'page' : undefined} onClick={onNavigate}>
      <span className={styles.subIcon}><Icon size={17} aria-hidden="true" /></span>
      <span className={styles.subCopy}><strong>{name}</strong><small>{description}</small></span>
    </Link>
  ));
}

function animateNavigation(root, variant) {
  if (!root || typeof root.animate !== 'function') return;
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (preference.matches) return;

  const animations = navigationMotion[variant].flatMap(({ target, frames, duration, delay = 0 }) => {
    const elements = target ? [...root.querySelectorAll(target)] : [root];
    return elements.map(element => element.animate(frames, {
      duration, delay, easing: 'cubic-bezier(.2,.7,.27,1)', fill: 'backwards'
    }));
  });
  const cancel = () => animations.forEach(animation => animation.cancel());
  preference.addEventListener('change', cancel, { once: true });
  return () => {
    preference.removeEventListener('change', cancel);
    cancel();
  };
}

function MenuGlyph({ open }) {
  const root = useRef(null);
  const previous = useRef(open);

  useEffect(() => {
    if (previous.current === open) return;
    previous.current = open;
    return animateNavigation(root.current, open ? 'menu-open' : 'menu-close');
  }, [open]);

  return (
    <span className={styles.menuGlyph} ref={root} data-open={open} aria-hidden="true">
      <span data-stroke="top" />
      <span data-stroke="middle" />
      <span data-stroke="bottom" />
    </span>
  );
}

export default function Navbar() {
  const pathname = usePathname() ?? '/';
  const { data: session } = useSession();
  const [desktopOpen, setDesktopOpen] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState(null);
  const header = useRef(null);
  const mobileToggle = useRef(null);
  const desktopToggles = useRef({});
  const desktopPanels = useRef({});
  const mobilePanel = useRef(null);
  const mobileSubmenu = useRef(null);
  const leaveTimer = useRef(null);
  const pinnedDropdown = useRef(null);

  function closeNavigation() {
    pinnedDropdown.current = null;
    clearTimeout(leaveTimer.current);
    setDesktopOpen(null);
    setMobileOpen(false);
  }

  useEffect(() => {
    closeNavigation();
  }, [pathname]);

  useEffect(() => {
    if (desktopOpen) return animateNavigation(desktopPanels.current[desktopOpen], desktopOpen);
  }, [desktopOpen]);

  useEffect(() => {
    if (mobileOpen) return animateNavigation(mobilePanel.current, 'mobile-panel');
  }, [mobileOpen]);

  useEffect(() => {
    if (mobileOpen && mobileSection) return animateNavigation(mobileSubmenu.current, 'mobile-section');
  }, [mobileOpen, mobileSection]);

  useEffect(() => {
    const layout = window.matchMedia('(min-width: 76rem)');
    const closeOutside = event => {
      if (!header.current?.contains(event.target)) closeNavigation();
    };
    layout.addEventListener('change', closeNavigation);
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    return () => {
      clearTimeout(leaveTimer.current);
      layout.removeEventListener('change', closeNavigation);
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
    };
  }, []);

  function handleEscape(event) {
    if (event.key !== 'Escape' || (!mobileOpen && !desktopOpen)) return;
    event.stopPropagation();
    if (mobileOpen) mobileToggle.current?.focus();
    else desktopToggles.current[desktopOpen]?.focus();
    closeNavigation();
  }

  function toggleMobile() {
    setDesktopOpen(null);
    if (!mobileOpen) {
      setMobileSection(NAV_ITEMS.find(item => item.type === 'dropdown' && sectionIsActive(item, pathname))?.id ?? null);
    }
    setMobileOpen(open => !open);
  }

  return (
    <header ref={header} className={styles.header} onKeyDown={handleEscape}>
      <div className={styles.utility}>
        <div className={styles.utilityInner}>
          <span><Clock size={13} aria-hidden="true" />Senin–Jumat, 08.00–16.00 WIB</span>
          <div><ExternalLinks /></div>
        </div>
      </div>

      <div className={styles.frame}>
        <Link className={styles.brand} href="/" aria-label="Beranda PKK Fakultas Vokasi USU" onClick={closeNavigation}>
          <img src="/assets/mainlogo.webp" alt="" width="40" height="40" />
          <span>
            <small>Universitas Sumatera Utara</small>
            <strong>Fakultas Vokasi</strong>
            <span className={styles.brandLong}>Pendidikan, Kemahasiswaan &amp; Kealumnian</span>
          </span>
        </Link>

        <nav className={styles.desktop} aria-label="Navigasi utama">
          <ul>
            {NAV_ITEMS.map(item => {
              const active = sectionIsActive(item, pathname);
              if (item.type === 'link') return (
                <li key={item.href}>
                  <Link className={styles.topLink} href={item.href}
                    aria-current={active ? 'page' : undefined} onClick={closeNavigation}>{item.name}</Link>
                </li>
              );
              const open = desktopOpen === item.id;
              return (
                <li key={item.id} className={styles.desktopItem} data-desktop-dropdown
                  onPointerEnter={event => {
                    if (event.pointerType !== 'mouse' || pinnedDropdown.current) return;
                    if (desktopOpen && desktopOpen !== item.id && document.activeElement?.closest('[data-desktop-dropdown]')) return;
                    clearTimeout(leaveTimer.current);
                    setDesktopOpen(item.id);
                  }}
                  onPointerLeave={event => {
                    if (event.pointerType !== 'mouse' || pinnedDropdown.current === item.id || event.currentTarget.contains(document.activeElement)) return;
                    leaveTimer.current = setTimeout(() => setDesktopOpen(current => current === item.id ? null : current), 130);
                  }}
                  onBlur={event => {
                    if (!event.currentTarget.contains(event.relatedTarget)) {
                      if (pinnedDropdown.current === item.id) pinnedDropdown.current = null;
                      setDesktopOpen(current => current === item.id ? null : current);
                    }
                  }}>
                  <button ref={button => { desktopToggles.current[item.id] = button; }} type="button"
                    className={styles.topLink} data-active={active} aria-expanded={open}
                    aria-controls={`usu-desktop-${item.id}`}
                    onClick={() => {
                      clearTimeout(leaveTimer.current);
                      const next = pinnedDropdown.current === item.id ? null : item.id;
                      pinnedDropdown.current = next;
                      setDesktopOpen(next);
                    }}>
                    {item.name}<ChevronDown size={14} aria-hidden="true" />
                  </button>
                  <div id={`usu-desktop-${item.id}`} className={styles.dropdown} hidden={!open}
                    ref={panel => { desktopPanels.current[item.id] = panel; }}>
                    {open && (
                      <>
                        <div className={styles.dropdownTitle}>{item.name}<UsuMotion variant={item.id === 'pendidikan' ? 'stripe-pri' : item.id === 'kemahasiswaan' ? 'flower-ora' : 'circle-pri'} size="nav" /></div>
                        <div className={styles.subLinks} data-menu-items><SubLinks items={item.items} pathname={pathname} onNavigate={closeNavigation} /></div>
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className={styles.desktopActions}><AccountActions user={session?.user} onNavigate={closeNavigation} /></div>
        <button className={styles.mobileToggle} type="button" ref={mobileToggle} aria-expanded={mobileOpen}
          aria-controls="mobile-nav-drawer" onClick={toggleMobile}>
          <MenuGlyph open={mobileOpen} />
          {mobileOpen ? 'Tutup' : 'Menu'}
        </button>

        <nav id="mobile-nav-drawer" className={styles.mobile} ref={mobilePanel} aria-label="Navigasi utama" hidden={!mobileOpen}>
          {mobileOpen && (
            <>
              <div className={styles.mobileTitle}>Menu PKK Vokasi <UsuMotion variant="burger-sec" size="nav" /></div>
              <ul className={styles.mobileItems} data-menu-items>
                {NAV_ITEMS.map(item => {
                  const active = sectionIsActive(item, pathname);
                  const Icon = item.icon;
                  if (item.type === 'link') return (
                    <li key={item.href}>
                      <Link className={styles.mobileLink} href={item.href} aria-current={active ? 'page' : undefined}
                        onClick={closeNavigation}><Icon size={19} aria-hidden="true" />{item.name}</Link>
                    </li>
                  );
                  const expanded = mobileSection === item.id;
                  return (
                    <li key={item.id}>
                      <button type="button" className={styles.mobileLink} data-active={active} aria-expanded={expanded}
                        aria-controls={`usu-mobile-${item.id}`} onClick={() => setMobileSection(expanded ? null : item.id)}>
                        <Icon size={19} aria-hidden="true" />{item.name}<ChevronDown size={16} aria-hidden="true" />
                      </button>
                      <div id={`usu-mobile-${item.id}`} className={styles.subLinks} hidden={!expanded}
                        ref={expanded ? mobileSubmenu : undefined}>
                        {expanded && <SubLinks items={item.items} pathname={pathname} onNavigate={closeNavigation} />}
                      </div>
                    </li>
                  );
                })}
              </ul>
              <div className={styles.mobileActions}><AccountActions user={session?.user} onNavigate={closeNavigation} /></div>
              <div className={styles.mobileExternal}><ExternalLinks /></div>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
