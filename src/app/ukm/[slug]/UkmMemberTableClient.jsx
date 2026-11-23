'use client';

import { useState, useMemo } from 'react';
import { Search, Printer, X, UserCheck, Award, Users, ChevronRight } from 'lucide-react';

export default function UkmMemberTableClient({ members = [], ukmName = '' }) {
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState('semua');

  // Filter anggota
  const filtered = useMemo(() => {
    return members.filter((m) => {
      // Filter kategori penugasan
      if (filterRole === 'pembimbing') {
        const isPem = m.jabatan.toLowerCase().includes('pembimbing') || m.jabatan.toLowerCase().includes('pembina');
        if (!isPem) return false;
      } else if (filterRole === 'pimpinan') {
        const isPim =
          m.jabatan.toLowerCase().includes('ketua') ||
          m.jabatan.toLowerCase().includes('leader') ||
          m.jabatan.toLowerCase().includes('wakil') ||
          m.jabatan.toLowerCase().includes('sekretaris') ||
          m.jabatan.toLowerCase().includes('bendahara');
        if (!isPim) return false;
      } else if (filterRole === 'anggota') {
        const isAng = m.jabatan.toLowerCase().includes('anggota');
        if (!isAng) return false;
      }

      // Filter search
      if (!search.trim()) return true;
      const q = search.toLowerCase().trim();
      return (
        m.nama.toLowerCase().includes(q) ||
        m.idNumber.toLowerCase().includes(q) ||
        m.jabatan.toLowerCase().includes(q)
      );
    });
  }, [members, search, filterRole]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Toolbar Search & Filter */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.85rem',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap', flex: 1, minWidth: '260px' }}>
          {/* Search Box */}
          <div style={{ position: 'relative', width: '100%', maxWidth: '340px' }}>
            <Search
              size={16}
              style={{
                position: 'absolute',
                left: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: '#94a3b8',
                pointerEvents: 'none',
              }}
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama, NIM/NIP, jabatan..."
              style={{
                width: '100%',
                padding: '0.6rem 2.25rem 0.6rem 2.4rem',
                fontSize: '0.84rem',
                borderRadius: '8px',
                border: '1.5px solid #e2e8f0',
                outline: 'none',
                backgroundColor: '#ffffff',
                color: '#1e293b',
                transition: 'border-color 0.2s ease',
              }}
              onFocus={(e) => (e.target.style.borderColor = 'var(--usu-brand)')}
              onBlur={(e) => (e.target.style.borderColor = '#e2e8f0')}
              aria-label="Cari personil UKM"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                style={{
                  position: 'absolute',
                  right: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: '#94a3b8',
                  cursor: 'pointer',
                  padding: '2px',
                }}
                aria-label="Hapus kata kunci"
              >
                <X size={15} />
              </button>
            )}
          </div>

          {/* Role Filter Buttons */}
          <div
            style={{
              display: 'flex',
              gap: '4px',
              backgroundColor: '#f1f5f9',
              padding: '3px',
              borderRadius: '8px',
              border: '1px solid #e2e8f0',
              overflowX: 'auto',
            }}
          >
            {[
              { key: 'semua', label: 'Semua' },
              { key: 'pembimbing', label: 'Pembina' },
              { key: 'pimpinan', label: 'Pimpinan BPH' },
              { key: 'anggota', label: 'Anggota' },
            ].map((btn) => (
              <button
                key={btn.key}
                type="button"
                onClick={() => setFilterRole(btn.key)}
                style={{
                  padding: '0.4rem 0.75rem',
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  borderRadius: '6px',
                  border: 'none',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  backgroundColor: filterRole === btn.key ? 'var(--usu-brand)' : 'transparent',
                  color: filterRole === btn.key ? '#ffffff' : '#64748b',
                  whiteSpace: 'nowrap',
                }}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        {/* Print / Ekspor Salinan Button */}
        <button
          type="button"
          onClick={handlePrint}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '0.55rem 0.95rem',
            backgroundColor: '#ffffff',
            border: '1.5px solid #e2e8f0',
            borderRadius: '8px',
            fontSize: '0.8rem',
            fontWeight: 700,
            color: 'var(--usu-brand)',
            cursor: 'pointer',
            transition: 'all 0.15s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = 'var(--usu-brand)';
            e.currentTarget.style.backgroundColor = 'rgba(0, 105, 55, 0.04)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = '#e2e8f0';
            e.currentTarget.style.backgroundColor = '#ffffff';
          }}
          title="Cetak Salinan Resmi Daftar Anggota UKM"
        >
          <Printer size={15} />
          <span>Cetak Salinan SK</span>
        </button>
      </div>

      {/* Counter Info & Mobile Swipe Hint */}
      <div
        style={{
          fontSize: '0.825rem',
          color: '#64748b',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.5rem',
        }}
      >
        <span>
          Menampilkan <strong>{filtered.length}</strong> dari total <strong>{members.length}</strong> sivitas terdaftar
        </span>
        <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
          *Data bersumber dari SK Penetapan Dekan Fakultas Vokasi USU
        </span>
      </div>

      {/* Tabel Anggota Lengkap */}
      <div
        style={{
          border: '1px solid #e2e8f0',
          borderRadius: '12px',
          overflow: 'hidden',
          backgroundColor: '#ffffff',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.02)',
        }}
      >
        <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
            <thead>
              <tr
                style={{
                  backgroundColor: '#f8fafc',
                  textAlign: 'left',
                  fontSize: '0.76rem',
                  textTransform: 'uppercase',
                  color: '#475569',
                  letterSpacing: '0.04em',
                  borderBottom: '1.5px solid #e2e8f0',
                }}
              >
                <th style={{ padding: '0.85rem 1rem', width: '50px', textAlign: 'center' }}>No</th>
                <th style={{ padding: '0.85rem 1rem' }}>Nama Lengkap</th>
                <th style={{ padding: '0.85rem 1rem' }}>NIP / NIM</th>
                <th style={{ padding: '0.85rem 1rem' }}>Jabatan Dalam Penugasan SK</th>
                <th style={{ padding: '0.85rem 1rem', textAlign: 'center' }}>Status Sivitas</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ padding: '2.5rem 1rem', textAlign: 'center', color: '#64748b' }}>
                    Tidak ada personil yang sesuai dengan filter atau kata kunci &ldquo;{search}&rdquo;.
                  </td>
                </tr>
              ) : (
                filtered.map((m, idx) => {
                  const isPembina =
                    m.jabatan.toLowerCase().includes('pembimbing') ||
                    m.jabatan.toLowerCase().includes('pembina');
                  const isLeader =
                    m.jabatan.toLowerCase().includes('ketua') ||
                    m.jabatan.toLowerCase().includes('leader');
                  return (
                    <tr
                      key={m.nama + m.idNumber + idx}
                      style={{
                        borderBottom: '1px solid #f1f5f9',
                        backgroundColor: idx % 2 === 0 ? '#ffffff' : '#f8fafc',
                        transition: 'background-color 0.15s ease',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'rgba(0, 105, 55, 0.04)')}
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.backgroundColor = idx % 2 === 0 ? '#ffffff' : '#f8fafc')
                      }
                    >
                      <td style={{ padding: '0.85rem 1rem', textAlign: 'center', fontWeight: 600, color: '#94a3b8' }}>
                        {m.no || idx + 1}
                      </td>
                      <td style={{ padding: '0.85rem 1rem' }}>
                        <div style={{ fontWeight: 700, color: '#1e293b', fontSize: '0.875rem' }}>
                          {m.nama}
                        </div>
                      </td>
                      <td style={{ padding: '0.85rem 1rem', whiteSpace: 'nowrap' }}>
                        <span
                          style={{
                            fontFamily: 'monospace',
                            fontSize: '0.825rem',
                            fontWeight: 700,
                            color: isPembina ? 'var(--usu-brand)' : '#0c3b2a',
                            backgroundColor: isPembina ? 'rgba(0, 105, 55, 0.08)' : 'rgba(0, 105, 55, 0.05)',
                            padding: '0.2rem 0.55rem',
                            borderRadius: '4px',
                            border: '1px solid rgba(0, 105, 55, 0.15)',
                          }}
                        >
                          {m.idNumber}
                        </span>
                      </td>
                      <td style={{ padding: '0.85rem 1rem' }}>
                        <span
                          style={{
                            fontSize: '0.825rem',
                            fontWeight: isPembina || isLeader ? 800 : 600,
                            color: isPembina ? 'var(--usu-brand)' : isLeader ? '#b45309' : '#334155',
                          }}
                        >
                          {m.jabatan}
                        </span>
                      </td>
                      <td style={{ padding: '0.85rem 1rem', textAlign: 'center', whiteSpace: 'nowrap' }}>
                        <span
                          style={{
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            padding: '0.2rem 0.55rem',
                            borderRadius: '999px',
                            backgroundColor: isPembina ? 'rgba(0, 105, 55, 0.1)' : 'rgba(2, 132, 199, 0.1)',
                            color: isPembina ? 'var(--usu-brand)' : '#0284c7',
                          }}
                        >
                          {isPembina ? 'Dosen Pembina' : 'Mahasiswa Aktif'}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
