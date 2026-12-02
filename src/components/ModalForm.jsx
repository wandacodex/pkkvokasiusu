'use client';

import { useState, useEffect } from 'react';
import { X, Save, Check, Lock, Building2, User, Calendar, Award } from 'lucide-react';
import { PRODI_LIST } from '@/src/lib/mockData';
import { KEGIATAN_CATEGORIES, OFFICIAL_SOURCES } from '@/src/lib/kegiatanOptions';
import UsuMotion from '@/src/components/UsuMotion';

export default function ModalForm({
  isOpen,
  type = 'beasiswa', // 'beasiswa' | 'prestasi' | 'tracer' | 'surat' | 'kegiatan' | 'user'
  initialData = null,
  lockedProdi = null,
  onClose,
  onSubmit,
  isLoading = false,
}) {
  const [formData, setFormData] = useState({});

  useEffect(() => {
    if (initialData) {
      setFormData({
        ...initialData,
        prodi: lockedProdi || initialData.prodi || PRODI_LIST[0],
      });
    } else {
      const defaultProdi = lockedProdi || PRODI_LIST[0];

      if (type === 'beasiswa') {
        setFormData({
          namaMahasiswa: '',
          nim: '',
          prodi: defaultProdi,
          jenisBeasiswa: 'Beasiswa Bank Indonesia',
          periodeTahun: new Date().getFullYear(),
          ipk: '3.75',
        });
      } else if (type === 'prestasi') {
        setFormData({
          nama: '',
          nim: '',
          prodi: defaultProdi,
          namaKompetisi: '',
          capaian: 'Juara 1 (Gold Medal)',
          tingkat: 'Nasional',
          kategori: 'Sains & Teknologi Terapan',
          tahun: new Date().getFullYear(),
          penyelenggara: 'Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi',
          dosenPembimbing: '',
          fotoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80',
          deskripsi: '',
        });
      } else if (type === 'tracer') {
        setFormData({
          namaAlumni: '',
          nim: '',
          tahunLulus: new Date().getFullYear() - 1,
          prodi: defaultProdi,
          statusPekerjaan: 'Bekerja',
          namaInstansi: '',
          posisiJabatan: '',
          bidangUsaha: 'Teknologi Informasi / Jasa Keuangan',
          lokasiKerja: 'Medan',
          waktuTungguBulan: 2,
          keselarasanBidang: 'Sangat Selaras',
          tingkatGaji: 'Rp 5.000.000 - Rp 8.000.000',
          email: '',
          noHp: '',
        });
      } else if (type === 'surat') {
        setFormData({
          nama: '',
          nim: '',
          prodi: defaultProdi,
          semester: 4,
          email: '',
          noHp: '',
          jenisSurat: 'Surat Rekomendasi Beasiswa',
          keperluan: '',
          status: 'Diajukan',
          catatanAdmin: '',
          nomorSuratResmi: '-',
        });
      } else if (type === 'kegiatan') {
        setFormData({
          judul: '',
          deskripsi: '',
          kategori: KEGIATAN_CATEGORIES[0],
          tahun: new Date().getFullYear(),
          tanggalPelaksanaan: '2026-04-15',
          batasPendaftaran: '2026-04-01',
          penyelenggara: 'Direktorat Kemahasiswaan dan Alumni (DITMAWALUMNI USU)',
          sumberId: 'DITMAWALUMNI',
          sumberNama: 'DITMAWALUMNI USU',
          sumberUrl: 'https://ditmawalumni.usu.ac.id/id',
          lokasi: 'Auditorium USU / Daring',
          status: 'Aktif',
        });
      } else if (type === 'user') {
        setFormData({
          name: '',
          nim: '',
          username: '',
          email: '',
          tanggalLahir: '',
          password: '',
          category: 'pegawai',
          role: 'PEGAWAI',
          prodi: defaultProdi,
          nip: '',
          status: 'AKTIF',
        });
      }
    }
  }, [isOpen, initialData, type, lockedProdi]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'category') {
      const newRole = value === 'admin' ? 'ADMIN' : value === 'pegawai' ? 'PEGAWAI' : 'MAHASISWA';
      setFormData((prev) => ({
        ...prev,
        category: value,
        role: newRole,
        prodi: value === 'admin' ? null : (prev.prodi || PRODI_LIST[0]),
      }));
    } else if (name === 'sumberId') {
      let sUrl = 'https://dirpp.usu.ac.id/id';
      let sName = 'DIRPP USU';
      if (value === 'DITMAWALUMNI') {
        sUrl = 'https://ditmawalumni.usu.ac.id/id';
        sName = 'DITMAWALUMNI USU';
      } else if (value === 'DITPLM') {
        sUrl = 'https://ditplm.usu.ac.id/id';
        sName = 'DITPLM USU';
      } else if (value === 'INTERNAL') {
        sUrl = 'https://vokasi.usu.ac.id/id';
        sName = 'Fakultas Vokasi USU';
      }
      setFormData((prev) => ({
        ...prev,
        sumberId: value,
        sumberNama: sName,
        sumberUrl: sUrl,
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (lockedProdi && type !== 'kegiatan' && type !== 'user') {
      onSubmit({ ...formData, prodi: lockedProdi });
    } else {
      onSubmit(formData);
    }
  };

  const isEditing = Boolean(initialData?.id);

  const getTitle = () => {
    const action = isEditing ? 'Edit' : 'Tambah';
    if (type === 'beasiswa') return `${action} Data Penerima Beasiswa`;
    if (type === 'prestasi') return `${action} Data Mahasiswa Berprestasi`;
    if (type === 'tracer') return `${action} Data Tracer Study Alumni`;
    if (type === 'surat') return `${action} Pengajuan Permohonan Surat`;
    if (type === 'kegiatan') return `${action} Informasi Kegiatan & Agenda Kemahasiswaan`;
    if (type === 'user') return `${action} Pengguna & Penugasan Hak Akses`;
    return `${action} Data`;
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-container" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '640px' }}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <h3 className="modal-title">{getTitle()}<UsuMotion variant="stripe-pri" /></h3>
            {lockedProdi && type !== 'kegiatan' && type !== 'user' && (
              <span
                style={{
                  fontSize: '0.72rem',
                  backgroundColor: '#dbeafe',
                  color: '#1e40af',
                  padding: '0.2rem 0.5rem',
                  borderRadius: '6px',
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '3px',
                }}
              >
                <Lock size={11} />
                <span>{lockedProdi}</span>
              </span>
            )}
          </div>
          <button className="modal-close-btn" onClick={onClose} aria-label="Tutup Modal">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body" style={{ maxHeight: '72vh', overflowY: 'auto' }}>
            {/* === FORM BEASISWA === */}
            {type === 'beasiswa' && (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="input-group">
                    <label className="input-label">NIM Mahasiswa <span className="required">*</span></label>
                    <input
                      type="text"
                      name="nim"
                      value={formData.nim || ''}
                      onChange={handleChange}
                      placeholder="Contoh: 230501001"
                      required
                      className="input-text"
                    />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Nama Mahasiswa <span className="required">*</span></label>
                    <input
                      type="text"
                      name="namaMahasiswa"
                      value={formData.namaMahasiswa || ''}
                      onChange={handleChange}
                      placeholder="Nama Lengkap Mahasiswa"
                      required
                      className="input-text"
                    />
                  </div>
                </div>

                <div className="input-group">
                  <label className="input-label">Program Studi <span className="required">*</span></label>
                  <select
                    name="prodi"
                    value={lockedProdi || formData.prodi || PRODI_LIST[0]}
                    onChange={handleChange}
                    className="select-input"
                    disabled={Boolean(lockedProdi)}
                  >
                    {PRODI_LIST.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                  {lockedProdi && (
                    <small style={{ color: '#0284c7', fontSize: '0.75rem', marginTop: '3px', display: 'block' }}>
                      * Terkunci otomatis sesuai kewenangan Program Studi akun pegawai Anda.
                    </small>
                  )}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem' }}>
                  <div className="input-group">
                    <label className="input-label">Jenis Skema Beasiswa <span className="required">*</span></label>
                    <select
                      name="jenisBeasiswa"
                      value={formData.jenisBeasiswa || 'Beasiswa Bank Indonesia'}
                      onChange={handleChange}
                      className="select-input"
                    >
                      <option value="Beasiswa Bank Indonesia">Beasiswa Bank Indonesia</option>
                      <option value="Beasiswa KIP Kuliah">Beasiswa KIP Kuliah</option>
                      <option value="Beasiswa Bakti BCA">Beasiswa Bakti BCA</option>
                      <option value="Beasiswa Prestasi USU">Beasiswa Prestasi USU</option>
                      <option value="Beasiswa Bantuan Belajar Mahasiswa (BBM)">Beasiswa Bantuan Belajar Mahasiswa (BBM)</option>
                      <option value="Beasiswa ADik Afirmasi">Beasiswa ADik Afirmasi</option>
                      <option value="Beasiswa Yayasan Wook">Beasiswa Yayasan Wook</option>
                      <option value="Beasiswa BAZNAS">Beasiswa BAZNAS</option>
                      <option value="Beasiswa ParagonCorp">Beasiswa ParagonCorp</option>
                      <option value="Djarum Beasiswa Plus">Djarum Beasiswa Plus</option>
                    </select>
                  </div>

                  <div className="input-group">
                    <label className="input-label">Periode Tahun</label>
                    <input
                      type="number"
                      name="periodeTahun"
                      value={formData.periodeTahun || new Date().getFullYear()}
                      onChange={handleChange}
                      className="input-text"
                    />
                  </div>
                </div>
              </>
            )}

            {/* === FORM PRESTASI === */}
            {type === 'prestasi' && (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="input-group">
                    <label className="input-label">NIM Mahasiswa <span className="required">*</span></label>
                    <input
                      type="text"
                      name="nim"
                      value={formData.nim || ''}
                      onChange={handleChange}
                      required
                      placeholder="Contoh: 230501001"
                      className="input-text"
                    />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Nama Mahasiswa <span className="required">*</span></label>
                    <input
                      type="text"
                      name="nama"
                      value={formData.nama || ''}
                      onChange={handleChange}
                      required
                      placeholder="Nama Mahasiswa Berprestasi"
                      className="input-text"
                    />
                  </div>
                </div>

                <div className="input-group">
                  <label className="input-label">Program Studi <span className="required">*</span></label>
                  <select
                    name="prodi"
                    value={lockedProdi || formData.prodi || PRODI_LIST[0]}
                    onChange={handleChange}
                    className="select-input"
                    disabled={Boolean(lockedProdi)}
                  >
                    {PRODI_LIST.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                  {lockedProdi && (
                    <small style={{ color: '#0284c7', fontSize: '0.75rem', marginTop: '3px', display: 'block' }}>
                      * Terkunci otomatis sesuai kewenangan Program Studi akun pegawai Anda.
                    </small>
                  )}
                </div>

                <div className="input-group">
                  <label className="input-label">Nama Kompetisi / Kejuaraan <span className="required">*</span></label>
                  <input
                    type="text"
                    name="namaKompetisi"
                    value={formData.namaKompetisi || ''}
                    onChange={handleChange}
                    required
                    placeholder="Contoh: National Polytechnic English Olympic (NPEO)"
                    className="input-text"
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                  <div className="input-group">
                    <label className="input-label">Capaian Juara <span className="required">*</span></label>
                    <input
                      type="text"
                      name="capaian"
                      value={formData.capaian || ''}
                      onChange={handleChange}
                      required
                      placeholder="Contoh: Juara 1"
                      className="input-text"
                    />
                  </div>

                  <div className="input-group">
                    <label className="input-label">Tingkat</label>
                    <select name="tingkat" value={formData.tingkat || 'Nasional'} onChange={handleChange} className="select-input">
                      <option value="Internasional">Internasional</option>
                      <option value="Nasional">Nasional</option>
                      <option value="Wilayah/Provinsi">Wilayah/Provinsi</option>
                    </select>
                  </div>

                  <div className="input-group">
                    <label className="input-label">Tahun</label>
                    <input
                      type="number"
                      name="tahun"
                      value={formData.tahun || new Date().getFullYear()}
                      onChange={handleChange}
                      className="input-text"
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="input-group">
                    <label className="input-label">Penyelenggara</label>
                    <input
                      type="text"
                      name="penyelenggara"
                      value={formData.penyelenggara || ''}
                      onChange={handleChange}
                      placeholder="Puspresnas / Kemendikbudristek"
                      className="input-text"
                    />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Dosen Pembimbing</label>
                    <input
                      type="text"
                      name="dosenPembimbing"
                      value={formData.dosenPembimbing || ''}
                      onChange={handleChange}
                      placeholder="Nama Dosen Pembimbing"
                      className="input-text"
                    />
                  </div>
                </div>
              </>
            )}

            {/* === FORM TRACER STUDY === */}
            {type === 'tracer' && (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="input-group">
                    <label className="input-label">NIM Alumni <span className="required">*</span></label>
                    <input
                      type="text"
                      name="nim"
                      value={formData.nim || ''}
                      onChange={handleChange}
                      required
                      className="input-text"
                    />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Nama Alumni <span className="required">*</span></label>
                    <input
                      type="text"
                      name="namaAlumni"
                      value={formData.namaAlumni || ''}
                      onChange={handleChange}
                      required
                      className="input-text"
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem' }}>
                  <div className="input-group">
                    <label className="input-label">Program Studi</label>
                    <select
                      name="prodi"
                      value={lockedProdi || formData.prodi || PRODI_LIST[0]}
                      onChange={handleChange}
                      className="select-input"
                      disabled={Boolean(lockedProdi)}
                    >
                      {PRODI_LIST.map((p) => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                  </div>
                  <div className="input-group">
                    <label className="input-label">Tahun Lulus</label>
                    <input
                      type="number"
                      name="tahunLulus"
                      value={formData.tahunLulus || new Date().getFullYear() - 1}
                      onChange={handleChange}
                      className="input-text"
                    />
                  </div>
                </div>

                <div className="input-group">
                  <label className="input-label">Status Pekerjaan</label>
                  <select name="statusPekerjaan" value={formData.statusPekerjaan || 'Bekerja'} onChange={handleChange} className="select-input">
                    <option value="Bekerja">Bekerja Penuh Waktu</option>
                    <option value="Wiraswasta">Wiraswasta</option>
                    <option value="Melanjutkan Pendidikan">Melanjutkan Pendidikan</option>
                    <option value="Tidak Kerja Tetapi Sedang Mencari Pekerjaan">Sedang Mencari Kerja</option>
                    <option value="Belum Memungkinkan Bekerja">Belum Memungkinkan Bekerja</option>
                  </select>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="input-group">
                    <label className="input-label">Nama Instansi / Perusahaan</label>
                    <input
                      type="text"
                      name="namaInstansi"
                      value={formData.namaInstansi || ''}
                      onChange={handleChange}
                      placeholder="PT Bank Mandiri / Startup"
                      className="input-text"
                    />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Posisi / Jabatan</label>
                    <input
                      type="text"
                      name="posisiJabatan"
                      value={formData.posisiJabatan || ''}
                      onChange={handleChange}
                      placeholder="Software Developer / Staf Pajak"
                      className="input-text"
                    />
                  </div>
                </div>
              </>
            )}

            {/* === FORM KEGIATAN KEMAHASISWAAN (DIRPP, DITMAWALUMNI, DITPLM) === */}
            {type === 'kegiatan' && (
              <>
                <div className="input-group">
                  <label className="input-label">Judul Kegiatan / Agenda <span className="required">*</span></label>
                  <input
                    type="text"
                    name="judul"
                    value={formData.judul || ''}
                    onChange={handleChange}
                    required
                    placeholder="Contoh: Seleksi Proposal PKM 8 Bidang Menuju PIMNAS 39"
                    className="input-text"
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="input-group">
                    <label className="input-label">Kategori Kegiatan <span className="required">*</span></label>
                    <select name="kategori" value={formData.kategori || KEGIATAN_CATEGORIES[0]} onChange={handleChange} className="select-input">
                      {KEGIATAN_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>

                  <div className="input-group">
                    <label className="input-label">Sumber Resmi Penyelenggara</label>
                    <select name="sumberId" value={formData.sumberId || 'DITMAWALUMNI'} onChange={handleChange} className="select-input">
                      {OFFICIAL_SOURCES.map((src) => (
                        <option key={src.id} value={src.id}>{src.shortName}</option>
                      ))}
                      <option value="INTERNAL">Internal Fakultas Vokasi USU</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                  <div className="input-group">
                    <label className="input-label">Tanggal Pelaksanaan</label>
                    <input
                      type="text"
                      name="tanggalPelaksanaan"
                      value={formData.tanggalPelaksanaan || ''}
                      onChange={handleChange}
                      placeholder="2026-05-18 s.d. 2026-05-20"
                      className="input-text"
                    />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Batas Pendaftaran</label>
                    <input
                      type="text"
                      name="batasPendaftaran"
                      value={formData.batasPendaftaran || ''}
                      onChange={handleChange}
                      placeholder="2026-04-30"
                      className="input-text"
                    />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Status</label>
                    <select name="status" value={formData.status || 'Aktif'} onChange={handleChange} className="select-input">
                      <option value="Aktif">Aktif / Dibuka</option>
                      <option value="Mendatang">Mendatang</option>
                      <option value="Arsip">Arsip Selesai</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="input-group">
                    <label className="input-label">Penyelenggara Resmi</label>
                    <input
                      type="text"
                      name="penyelenggara"
                      value={formData.penyelenggara || ''}
                      onChange={handleChange}
                      className="input-text"
                    />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Tautan Sumber Informasi (URL)</label>
                    <input
                      type="url"
                      name="sumberUrl"
                      value={formData.sumberUrl || ''}
                      onChange={handleChange}
                      placeholder="https://ditmawalumni.usu.ac.id/id"
                      className="input-text"
                    />
                  </div>
                </div>

                <div className="input-group">
                  <label className="input-label">Deskripsi Lengkap Kegiatan</label>
                  <textarea
                    name="deskripsi"
                    rows={4}
                    value={formData.deskripsi || ''}
                    onChange={handleChange}
                    placeholder="Rincian informasi, syarat, dan benefit kegiatan..."
                    className="textarea-input"
                  />
                </div>
              </>
            )}

            {/* === FORM PENGGUNA & HAK AKSES (ADMIN ONLY) === */}
            {type === 'user' && (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="input-group">
                    <label className="input-label">Kategori Pengguna <span className="required">*</span></label>
                    <select name="category" value={formData.category || 'pegawai'} onChange={handleChange} className="select-input">
                      <option value="pegawai">Pegawai / Staf Program Studi</option>
                      <option value="admin">Administrator Sistem</option>
                      <option value="mahasiswa">Mahasiswa Aktif</option>
                    </select>
                  </div>
                  <div className="input-group">
                    <label className="input-label">Status Akun</label>
                    <select name="status" value={formData.status || 'AKTIF'} onChange={handleChange} className="select-input">
                      <option value="AKTIF">AKTIF</option>
                      <option value="NONAKTIF">NONAKTIF</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  {formData.category !== 'mahasiswa' && (
                    <div className="input-group">
                      <label className="input-label" htmlFor="account-nip">NIP <span className="required">*</span></label>
                      <input
                        id="account-nip"
                        type="text"
                        inputMode="numeric"
                        name="nip"
                        value={formData.nip || ''}
                        onChange={handleChange}
                        required
                        className="input-text"
                      />
                    </div>
                  )}

                  <div className="input-group">
                    <label className="input-label">Tanggal Lahir <span className="required">*</span></label>
                    <input
                      type="date"
                      name="tanggalLahir"
                      value={formData.tanggalLahir || ''}
                      onChange={handleChange}
                      required={!isEditing}
                      className="input-text"
                    />

                  </div>
                </div>

                {formData.category !== 'mahasiswa' && (
                  <div className="input-group">
                    <label className="input-label" htmlFor="account-password">Kata sandi</label>
                    <input
                      id="account-password"
                      type="password"
                      autoComplete="new-password"
                      aria-describedby="account-password-hint"
                      name="password"
                      minLength={12}
                      value={formData.password || ''}
                      onChange={handleChange}
                      className="input-text"
                    />
                    <small id="account-password-hint" style={{ color: 'var(--text-muted)' }}>
                      Isi minimal 12 karakter jika tanggal lahir tercantum di NIP.
                    </small>
                  </div>
                )}

                <div className="input-group">
                  <label className="input-label">Nama Lengkap & Gelar <span className="required">*</span></label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name || ''}
                    onChange={handleChange}
                    required
                    placeholder="Contoh: Budi Santoso, S.Kom., M.Kom."
                    className="input-text"
                  />
                </div>

                {formData.category === 'pegawai' && (
                  <div className="input-group" style={{ backgroundColor: '#eff6ff', padding: '1rem', borderRadius: '10px', border: '1px solid #bfdbfe' }}>
                    <label className="input-label" style={{ color: '#1e40af', fontWeight: 700 }}>
                      Program Studi Penugasan (Data-Level Access Control) <span className="required">*</span>
                    </label>
                    <select
                      name="prodi"
                      value={formData.prodi || PRODI_LIST[0]}
                      onChange={handleChange}
                      className="select-input"
                      required
                    >
                      {PRODI_LIST.map((p) => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                    <small style={{ color: '#1e40af', fontSize: '0.75rem', marginTop: '4px', display: 'block' }}>
                      * Pegawai ini hanya akan dapat mengakses data yang berasal dari Program Studi yang dipilih di atas.
                    </small>
                  </div>
                )}

                {formData.category === 'mahasiswa' && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div className="input-group">
                      <label className="input-label">NIM</label>
                      <input
                        type="text"
                        name="nim"
                        value={formData.nim || ''}
                        onChange={handleChange}
                        required
                        placeholder="Contoh: 230501001"
                        className="input-text"
                      />
                    </div>
                    <div className="input-group">
                      <label className="input-label">Program Studi</label>
                      <select name="prodi" value={formData.prodi || PRODI_LIST[0]} onChange={handleChange} className="select-input">
                        {PRODI_LIST.map((p) => (
                          <option key={p} value={p}>{p}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose} disabled={isLoading}>
              Batal
            </button>
            <button type="submit" className="btn btn-primary" disabled={isLoading}>
              {isLoading ? 'Menyimpan...' : (
                <>
                  <Save size={16} />
                  <span>Simpan ke Database</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
