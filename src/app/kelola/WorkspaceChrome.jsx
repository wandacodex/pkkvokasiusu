import { Building2, FileText, Lock, LogOut, RotateCcw, ShieldCheck } from 'lucide-react';
import SectionMotion from '@/src/components/SectionMotion';
import styles from './workspace.module.css';

export function WorkspaceOverview({ admin, name, prodi, moduleCount, accountCount, loading, onGenerate, onReset, onSignOut }) {
  const scope = prodi || 'Program studi';
  const RoleIcon = admin ? ShieldCheck : Building2;

  return (
    <section className={styles.overview} aria-labelledby="workspace-title">
      <div className={`container ${styles.overviewGrid}`}>
        <div className={styles.overviewCopy}>
          <p className={styles.eyebrow}><RoleIcon size={17} aria-hidden="true" /> {admin ? 'Administrasi Fakultas Vokasi' : 'Ruang kerja pegawai'}</p>
          <h1 id="workspace-title">{admin ? 'Konsol Administrator' : scope}</h1>
          <p>{admin ? 'Kelola data lintas program studi, sinkronisasi kegiatan resmi, dan hak akses pengguna.' : 'Kelola data beasiswa, prestasi, dan alumni untuk program studi yang ditugaskan.'}</p>
          <div className={styles.actions}>
            <button type="button" className="usu-button usu-button--primary" onClick={onGenerate}>
              <FileText size={16} aria-hidden="true" /> Generator Surat (.docx)
            </button>
            {admin && (
              <button type="button" className={styles.secondary} onClick={onReset}>
                <RotateCcw size={16} aria-hidden="true" /> Reset Seed Data
              </button>
            )}
            <button type="button" className={styles.secondary} onClick={onSignOut}>
              <LogOut size={16} aria-hidden="true" /> Keluar Sesi
            </button>
          </div>
        </div>

        <div className={styles.overviewPanel}>
          <SectionMotion scene={admin ? 'admin' : 'employee'} size="panel" className={styles.overviewArt} />
          <div className={styles.overviewFooter}>
            <span className={styles.workspaceAccount}>
              {admin && <span className={styles.accountIcon}><ShieldCheck size={17} aria-hidden="true" /></span>}
              <span><b>{name}</b><small>{admin ? 'Sesi administrator' : 'Pegawai Program Studi'}</small></span>
            </span>
            {!admin && <span className={styles.scope}><Lock size={14} aria-hidden="true" /> Akses terikat prodi</span>}
          </div>
          {admin && (
            <dl className={styles.adminStats}>
              <div><dt>Modul pengelolaan</dt><dd>{moduleCount}</dd></div>
              <div><dt>Akun terdaftar</dt><dd>{loading ? '—' : accountCount}</dd></div>
            </dl>
          )}
        </div>
      </div>
    </section>
  );
}

export function WorkspaceModules({ modules, active, onSelect, loading }) {
  return (
    <nav className={styles.modules} aria-label="Modul pengelolaan">
      <div className={styles.modulesHeading}><h2>Modul pengelolaan</h2><SectionMotion scene="modules" size="small" /></div>
      <div className={styles.moduleList}>
        {modules.map(({ id, label, detail, count, icon: Icon }) => (
          <button type="button" aria-pressed={id === active} aria-controls="workspace-module" onClick={() => onSelect(id)} key={id}>
            <span className={styles.moduleIcon}><Icon size={20} aria-hidden="true" /></span>
            <span className={styles.moduleText}><strong>{label}</strong><small>{detail}</small></span>
            <span className={styles.moduleCount} aria-label={loading ? 'Memuat jumlah data' : `${count} data`}>{loading ? '—' : count}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
