'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  AlertCircle, ArrowLeft, ArrowRight, Building2, CheckCircle2, IdCard,
  LoaderCircle, Lock, ShieldCheck, UserRound
} from 'lucide-react';
import SectionMotion from '@/src/components/SectionMotion';
import UsuMotion from '@/src/components/UsuMotion';
import styles from './login.module.css';

function DirectoryProfile({ profile }) {
  const [photoFailed, setPhotoFailed] = useState(false);

  return (
    <div className={styles.preview} role="status">
      <span className={styles.avatar}>
        {profile.photo && !photoFailed
          ? <img src={profile.photo} alt="" width="42" height="48" referrerPolicy="no-referrer" onError={() => setPhotoFailed(true)} />
          : <UserRound size={20} aria-hidden="true" />}
      </span>
      <div>
        <small>Direktori USU</small>
        <strong>{profile.name}</strong>
        {profile.unit && <span>{profile.unit}</span>}
      </div>
      <CheckCircle2 size={18} aria-hidden="true" />
    </div>
  );
}

export default function LoginExperience({
  nip, credential, profile, checking, profileUnavailable, isLoading, errorMsg,
  onNipChange, onCredentialChange, onSubmit,
}) {
  const [focusedField, setFocusedField] = useState();
  const phase = errorMsg ? 'error' : isLoading || checking ? 'pending' : focusedField;

  return (
    <div className={styles.page}>
      <div className={'container ' + styles.layout}>
        <aside className={styles.brand} aria-labelledby="login-portal-title">
          <div className={styles.brandLockup}>
            <Image src="/assets/mainlogo.webp" width={42} height={42} alt="" />
            <span>Fakultas Vokasi<br />Universitas Sumatera Utara</span>
            <UsuMotion variant="circle-sec2" size="small" />
          </div>
          <div className={styles.brandCopy}>
            <h2 id="login-portal-title">Portal Pengelola Vokasi</h2>
            <p>Ruang kerja pengelolaan data dan layanan Fakultas Vokasi USU.</p>
          </div>
          <SectionMotion scene="login" size="panel" phase={phase} className={styles.desktopScene} />
          <div className={styles.rolePanel}>
            <ul role="list">
              <li><ShieldCheck size={18} aria-hidden="true" /><span><strong>Administrator</strong><small>Data fakultas dan hak akses</small></span></li>
              <li><Building2 size={18} aria-hidden="true" /><span><strong>Pegawai</strong><small>Data program studi</small></span></li>
            </ul>
          </div>
        </aside>

        <section className={styles.formPanel} aria-labelledby="login-title">
          <Link href="/" className={styles.back}><ArrowLeft size={16} aria-hidden="true" /> Kembali ke beranda</Link>
          <header className={styles.heading}>
            <p><ShieldCheck size={15} aria-hidden="true" /> Administrator dan Pegawai</p>
            <h1 id="login-title">Masuk ke portal</h1>
            <p>Gunakan NIP yang terdaftar di portal PKK Vokasi.</p>
          </header>
          <SectionMotion scene="login" size="panel" phase={phase} className={styles.mobileScene} />

          <form onSubmit={onSubmit} className={styles.form}>
            <div>
              <label htmlFor="login-nip">Nomor Induk Pegawai (NIP)</label>
              <div className={styles.inputWrap}>
                <IdCard size={18} aria-hidden="true" />
                <input
                  id="login-nip"
                  type="text"
                  inputMode="numeric"
                  autoComplete="username"
                  placeholder="Masukkan NIP"
                  value={nip}
                  onChange={event => onNipChange(event.target.value)}
                  onFocus={() => setFocusedField('nim')}
                  onBlur={() => setFocusedField(undefined)}
                  disabled={isLoading}
                  required
                />
              </div>
              {checking && <p className={styles.checking} role="status"><SectionMotion scene="verification" size="small" /> Mencari profil di Direktori USU</p>}
              {profile && <DirectoryProfile key={profile.name + profile.photo} profile={profile} />}
              {profileUnavailable && <p className={styles.hint} role="status">Pratinjau profil belum tersedia. Anda tetap bisa mencoba masuk.</p>}
            </div>

            <div>
              <label htmlFor="login-credential">Tanggal lahir atau kata sandi</label>
              <div className={styles.inputWrap}>
                <Lock size={18} aria-hidden="true" />
                <input
                  id="login-credential"
                  type="password"
                  autoComplete="current-password"
                  value={credential}
                  onChange={event => onCredentialChange(event.target.value)}
                  onFocus={() => setFocusedField('date')}
                  onBlur={() => setFocusedField(undefined)}
                  aria-describedby="login-date-format"
                  disabled={isLoading}
                  required
                />
              </div>
              <p id="login-date-format" className={styles.hint}>Gunakan kata sandi akun, atau masukkan tanggal lahir dengan format DD/MM/YYYY jika akun Anda mendukungnya.</p>
            </div>

            {errorMsg && <div className={styles.notice} data-tone="error" role="alert"><AlertCircle size={19} aria-hidden="true" /><span>{errorMsg}</span></div>}
            <button type="submit" className={'usu-button usu-button--primary ' + styles.submit} disabled={isLoading}>
              <span>{isLoading ? 'Sedang masuk…' : 'Masuk'}</span>
              {isLoading ? <LoaderCircle size={19} className={styles.spinner} aria-hidden="true" /> : <ArrowRight size={19} aria-hidden="true" />}
            </button>
          </form>

          <p className={styles.footer}>Sistem Informasi PKK Fakultas Vokasi Universitas Sumatera Utara</p>
        </section>
      </div>
    </div>
  );
}
