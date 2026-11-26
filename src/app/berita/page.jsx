'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Newspaper,
  Calendar,
  User,
  ExternalLink,
  Search,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  X,
  Share2,
  Building2,
  GraduationCap,
  Sparkles,
  RefreshCw,
  Eye
} from 'lucide-react';
import UsuMotion from '@/src/components/UsuMotion';

export default function BeritaPage() {
  const [site, setSite] = useState('FV'); // 'FV' (Vokasi) | 'USU' (Pusat)
  const [newsList, setNewsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // Article Reader Modal state
  const [activeArticle, setActiveArticle] = useState(null);

  const fetchNews = async (targetSite = site, targetPage = page, query = searchQuery) => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        site: targetSite,
        limit: '9',
        page: String(targetPage),
      });
      if (query.trim()) {
        params.set('q', query.trim());
      }

      const res = await fetch(`/api/berita?${params.toString()}`);
      const json = await res.json();

      if (json.success && Array.isArray(json.data)) {
        setNewsList(json.data);
        setTotal(json.total || json.data.length);
        setTotalPages(json.totalPages || 1);
      }
    } catch (err) {
      console.error('Failed to load news:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews(site, page, searchQuery);
  }, [site, page]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchNews(site, 1, searchQuery);
  };

  const handleSiteChange = (newSite) => {
    if (newSite === site) return;
    setSite(newSite);
    setPage(1);
  };

  return (
    <div style={{ backgroundColor: '#f8fafc', minHeight: '100vh', paddingBottom: '6rem' }}>
      {/* 1. Hero Banner */}
      <section
        style={{
          position: 'relative',
          paddingTop: '3.5rem',
          paddingBottom: '5.5rem',
          backgroundColor: '#005028',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(90deg, #006535 20%, #038A47 45%, #43AD35 70%, rgba(161, 197, 23, 0) 90%)',
            zIndex: 1,
          }}
        />

        {/* Ornament Motif */}
        <div
          style={{
            position: 'absolute',
            left: '2%',
            bottom: '-20%',
            width: '280px',
            height: '280px',
            opacity: 0.12,
            backgroundImage: 'url(/ornament/flower-ora.svg)',
            backgroundRepeat: 'no-repeat',
            backgroundSize: 'contain',
            pointerEvents: 'none',
            zIndex: 2,
          }}
        />

        <div className="container" style={{ position: 'relative', zIndex: 10, maxWidth: '1240px', margin: '0 auto' }}>
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" style={{ marginBottom: '1.25rem' }}>
            <ol style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', listStyle: 'none', padding: 0, margin: 0, fontSize: '0.85rem' }}>
              <li>
                <Link href="/" style={{ color: 'rgba(255, 255, 255, 0.85)', textDecoration: 'none' }}>
                  <span>Beranda</span>
                </Link>
              </li>
              <li style={{ color: 'rgba(255, 255, 255, 0.5)' }}>/</li>
              <li>
                <span style={{ color: '#ffffff', fontWeight: 600 }}>Warta & Berita Resmi</span>
              </li>
            </ol>
          </nav>

          <div style={{ maxWidth: '780px' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                backgroundColor: 'rgba(255, 255, 255, 0.15)',
                color: '#fef08a',
                padding: '0.25rem 0.75rem',
                borderRadius: '999px',
                fontSize: '0.78rem',
                fontWeight: 700,
                marginBottom: '0.75rem',
                border: '1px solid rgba(255, 255, 255, 0.2)',
              }}
            >
              <Sparkles size={14} />
              <span>Sumber Resmi: Portal Berita USU & Vokasi</span>
            </div>

            <h1
              style={{
                color: '#ffffff',
                fontSize: 'clamp(2rem, 4vw, 2.75rem)',
                fontWeight: 800,
                lineHeight: 1.15,
                margin: '0 0 0.5rem',
                fontFamily: 'Outfit, sans-serif',
                letterSpacing: '-0.02em',
              }}
            >
              Warta & Berita Resmi
              <UsuMotion variant="stripe-pri" size="hero" />
            </h1>
            <p style={{ color: '#e0ebe4', fontSize: '1rem', lineHeight: 1.6, margin: 0 }}>
              Kumpulan informasi, warta prestasi, kegiatan tridharma, serta agenda penting di lingkungan Fakultas Vokasi dan Universitas Sumatera Utara.
            </p>
          </div>
        </div>
      </section>

      {/* 2. Main Content Card */}
      <div className="container" style={{ position: 'relative', zIndex: 20, maxWidth: '1240px', margin: '-3rem auto 0', paddingLeft: '1rem', paddingRight: '1rem' }}>
        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '20px',
            boxShadow: '0 10px 40px -10px rgba(0, 0, 0, 0.08), 0 0 1px 1px rgba(0, 0, 0, 0.04)',
            padding: 'clamp(1.25rem, 2.5vw, 2.25rem)',
            border: '1px solid #edf2f7',
          }}
        >
          {/* Controls: Site Switcher + Search Bar */}
          <div className="usu-control-row"
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '1rem',
              paddingBottom: '1.5rem',
              borderBottom: '1px solid #f1f5f9',
              marginBottom: '2rem',
            }}
          >
            {/* Tabs Switcher: Vokasi vs USU Pusat */}
            <div
              style={{
                display: 'inline-flex',
                backgroundColor: '#f1f5f9',
                padding: '0.3rem',
                borderRadius: '12px',
                gap: '0.35rem',
              }}
            >
              <button
                type="button"
                onClick={() => handleSiteChange('FV')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  padding: '0.55rem 1rem',
                  borderRadius: '9px',
                  border: 'none',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  backgroundColor: site === 'FV' ? '#006535' : 'transparent',
                  color: site === 'FV' ? '#ffffff' : '#475569',
                  boxShadow: site === 'FV' ? '0 2px 8px rgba(0, 101, 53, 0.25)' : 'none',
                  transition: 'all 0.2s',
                }}
              >
                <Building2 size={16} />
                <span>Berita Fakultas Vokasi (480+)</span>
              </button>

              <button
                type="button"
                onClick={() => handleSiteChange('USU')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  padding: '0.55rem 1rem',
                  borderRadius: '9px',
                  border: 'none',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  backgroundColor: site === 'USU' ? '#006535' : 'transparent',
                  color: site === 'USU' ? '#ffffff' : '#475569',
                  boxShadow: site === 'USU' ? '0 2px 8px rgba(0, 101, 53, 0.25)' : 'none',
                  transition: 'all 0.2s',
                }}
              >
                <GraduationCap size={16} />
                <span>Berita Universitas USU Pusat (2.139+)</span>
              </button>
            </div>

            {/* Search Input */}
            <form className="usu-search-form" onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '0.5rem', width: '100%', maxWidth: '340px' }}>
              <div style={{ position: 'relative', flex: 1 }}>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari judul berita..."
                  style={{
                    width: '100%',
                    padding: '0.55rem 1rem 0.55rem 2.35rem',
                    borderRadius: '10px',
                    border: '1.5px solid #cbd5e1',
                    fontSize: '0.85rem',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                  className="focus:border-[#006535]"
                />
                <Search
                  size={16}
                  style={{
                    position: 'absolute',
                    left: '0.75rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: '#94a3b8',
                  }}
                />
              </div>
              <button
                type="submit"
                style={{
                  padding: '0.55rem 0.95rem',
                  borderRadius: '10px',
                  backgroundColor: '#006535',
                  color: '#ffffff',
                  border: 'none',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                }}
                className="hover:bg-[#005028]"
              >
                Cari
              </button>
            </form>
          </div>

          {/* Status Bar */}
          <div className="usu-result-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem', fontSize: '0.85rem', color: '#64748b' }}>
            <div>
              Menampilkan {newsList.length} dari total <strong>{total}</strong> warta berita (Halaman {page} dari {totalPages})
              <UsuMotion variant="pixel-sec2" size="small" />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.78rem' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#16a34a', display: 'inline-block' }} />
              <span>Terhubung API: <strong>{site === 'FV' ? 'vokasi.usu.ac.id' : 'konten.usu.ac.id'}</strong></span>
            </div>
          </div>

          {/* Loading State */}
          {loading && (
            <div style={{ textAlign: 'center', padding: '4rem 1rem', color: 'var(--usu-brand)' }}>
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  margin: '0 auto 1rem',
                  border: '3px solid #006535',
                  borderTopColor: 'transparent',
                  borderRadius: '50%',
                  animation: 'spin 0.8s linear infinite',
                }}
              />
              <div style={{ fontWeight: 700, fontSize: '1rem' }}>Memuat Berita Resmi USU...</div>
              <p style={{ color: '#64748b', fontSize: '0.85rem', margin: '0.35rem 0 0' }}>Mengambil konten terbaru langsung dari server kampus</p>
            </div>
          )}

          {/* Empty State */}
          {!loading && newsList.length === 0 && (
            <div style={{ textAlign: 'center', padding: '4rem 1rem', backgroundColor: '#f8fafc', borderRadius: '12px', border: '1px dashed #cbd5e1' }}>
              <Newspaper size={40} style={{ color: '#94a3b8', margin: '0 auto 0.75rem' }} />
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#334155', margin: '0 0 0.35rem' }}>Tidak Ada Berita Ditemukan</h3>
              <p style={{ fontSize: '0.85rem', color: '#64748b', margin: '0 0 1rem' }}>Coba ubah kata kunci pencarian atau beralih ke sumber berita lainnya.</p>
              <button
                type="button"
                onClick={() => { setSearchQuery(''); fetchNews(site, 1, ''); }}
                style={{
                  padding: '0.5rem 1rem',
                  borderRadius: '8px',
                  backgroundColor: '#006535',
                  color: '#ffffff',
                  border: 'none',
                  fontWeight: 700,
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                }}
              >
                Reset Pencarian
              </button>
            </div>
          )}

          {/* News Grid */}
          {!loading && newsList.length > 0 && (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 320px), 1fr))',
                gap: '1.75rem',
                marginBottom: '2.5rem',
              }}
            >
              {newsList.map((item) => (
                <article
                  key={item.id}
                  style={{
                    backgroundColor: '#ffffff',
                    borderRadius: '14px',
                    border: '1px solid #e2e8f0',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
                    transition: 'transform 0.2s, box-shadow 0.2s',
                  }}
                  className="hover:shadow-lg hover:-translate-y-1"
                >
                  {/* Thumbnail Image */}
                  <div style={{ position: 'relative', height: '190px', width: '100%', backgroundColor: '#0f172a', overflow: 'hidden' }}>
                    <img
                      src={item.thumbnail}
                      alt={item.title}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                      }}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.src = 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=800';
                      }}
                    />

                    {/* Category Badge */}
                    <div
                      style={{
                        position: 'absolute',
                        top: '12px',
                        left: '12px',
                        backgroundColor: 'rgba(0, 101, 53, 0.92)',
                        color: '#ffffff',
                        padding: '0.2rem 0.55rem',
                        borderRadius: '6px',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        backdropFilter: 'blur(4px)',
                      }}
                    >
                      {item.categoryLabel}
                    </div>

                    {/* Source Site Badge */}
                    <div
                      style={{
                        position: 'absolute',
                        bottom: '12px',
                        left: '12px',
                        backgroundColor: item.site === 'FV' ? 'rgba(2, 132, 199, 0.92)' : 'rgba(180, 83, 9, 0.92)',
                        color: '#ffffff',
                        padding: '0.2rem 0.55rem',
                        borderRadius: '6px',
                        fontSize: '0.68rem',
                        fontWeight: 700,
                        backdropFilter: 'blur(4px)',
                      }}
                    >
                      {item.siteLabel}
                    </div>
                  </div>

                  {/* Body Content */}
                  <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'space-between' }}>
                    <div>
                      {/* Meta: Date & Writer */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.75rem', color: '#64748b', marginBottom: '0.65rem' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Calendar size={13} style={{ color: 'var(--usu-brand)' }} />
                          <span>{item.dateFormatted}</span>
                        </span>
                        <span>•</span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          <User size={13} style={{ color: '#0284c7' }} />
                          <span>{item.writer}</span>
                        </span>
                      </div>

                      {/* Title */}
                      <h2
                        onClick={() => setActiveArticle(item)}
                        style={{
                          fontSize: '1rem',
                          fontWeight: 700,
                          color: '#0f172a',
                          lineHeight: 1.4,
                          margin: '0 0 0.65rem',
                          cursor: 'pointer',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                        className="hover:text-[#006535]"
                        title={item.title}
                      >
                        {item.title}
                      </h2>

                      {/* Excerpt */}
                      <p
                        style={{
                          fontSize: '0.82rem',
                          color: '#475569',
                          lineHeight: 1.55,
                          margin: '0 0 1rem',
                          display: '-webkit-box',
                          WebkitLineClamp: 3,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                      >
                        {item.excerpt || item.shortContent}
                      </p>
                    </div>

                    {/* Bottom Action Bar */}
                    <div
                      style={{
                        paddingTop: '0.75rem',
                        borderTop: '1px solid #f1f5f9',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => setActiveArticle(item)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#006535',
                          fontSize: '0.82rem',
                          fontWeight: 700,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          cursor: 'pointer',
                          padding: 0,
                        }}
                        className="hover:underline"
                      >
                        <span>Baca Artikel</span>
                        <ArrowRight size={14} />
                      </button>

                      {item.sourceWeb && (
                        <a
                          href={item.sourceWeb}
                          target="_blank"
                          rel="noreferrer noopener"
                          style={{
                            color: '#64748b',
                            fontSize: '0.75rem',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '3px',
                            textDecoration: 'none',
                          }}
                          className="hover:text-[#0f172a]"
                          title="Buka sumber asli di website resmi USU"
                        >
                          <span>Sumber Web</span>
                          <ExternalLink size={12} />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Pagination Controls */}
          {!loading && totalPages > 1 && (
            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: '0.5rem',
                marginTop: '1.5rem',
                paddingTop: '1.5rem',
                borderTop: '1px solid #f1f5f9',
              }}
            >
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage(p => Math.max(1, p - 1))}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '0.45rem 0.85rem',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  backgroundColor: page <= 1 ? '#f1f5f9' : '#ffffff',
                  color: page <= 1 ? '#94a3b8' : '#0f172a',
                  cursor: page <= 1 ? 'not-allowed' : 'pointer',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                }}
              >
                <ChevronLeft size={16} />
                <span>Sebelumnya</span>
              </button>

              <span style={{ fontSize: '0.85rem', color: '#475569', fontWeight: 600, padding: '0 0.5rem' }}>
                Halaman {page} dari {totalPages}
              </span>

              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '0.45rem 0.85rem',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  backgroundColor: page >= totalPages ? '#f1f5f9' : '#ffffff',
                  color: page >= totalPages ? '#94a3b8' : '#0f172a',
                  cursor: page >= totalPages ? 'not-allowed' : 'pointer',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                }}
              >
                <span>Berikutnya</span>
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Article Reader Modal */}
      {activeArticle && (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            backgroundColor: 'rgba(15, 23, 42, 0.75)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.25rem',
          }}
          onClick={() => setActiveArticle(null)}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '20px',
              maxWidth: '820px',
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              position: 'relative',
              boxSizing: 'border-box',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header Bar */}
            <div
              style={{
                position: 'sticky',
                top: 0,
                backgroundColor: '#ffffff',
                borderBottom: '1px solid #e2e8f0',
                padding: '1rem 1.5rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                zIndex: 20,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span
                  style={{
                    backgroundColor: '#e6f4ea',
                    color: '#006535',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    padding: '0.2rem 0.55rem',
                    borderRadius: '6px',
                  }}
                >
                  {activeArticle.siteLabel}
                </span>
                <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                  {activeArticle.dateFormatted}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                style={{
                  background: '#f1f5f9',
                  border: 'none',
                  borderRadius: '50%',
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#475569',
                  cursor: 'pointer',
                }}
                className="hover:bg-slate-200"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div style={{ padding: '1.5rem clamp(1.25rem, 3vw, 2.25rem)' }}>
              {/* Title */}
              <h1
                style={{
                  fontSize: 'clamp(1.35rem, 2.5vw, 1.85rem)',
                  fontWeight: 800,
                  color: '#0f172a',
                  lineHeight: 1.3,
                  margin: '0 0 1rem',
                  fontFamily: 'Outfit, sans-serif',
                }}
              >
                {activeArticle.title}
                <UsuMotion variant="flower-ora" size="hero" />
              </h1>

              {/* Author & Unit */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '0.75rem',
                  padding: '0.75rem 1rem',
                  backgroundColor: '#f8fafc',
                  borderRadius: '10px',
                  marginBottom: '1.5rem',
                  fontSize: '0.82rem',
                  color: '#475569',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <User size={16} style={{ color: '#006535' }} />
                  <span>Penulis: <strong>{activeArticle.writer}</strong></span>
                  {activeArticle.subUnit && (
                    <>
                      <span>•</span>
                      <span>{activeArticle.subUnit}</span>
                    </>
                  )}
                </div>

                {activeArticle.sourceWeb && (
                  <a
                    href={activeArticle.sourceWeb}
                    target="_blank"
                    rel="noreferrer noopener"
                    style={{
                      color: '#006535',
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '3px',
                      textDecoration: 'none',
                    }}
                    className="hover:underline"
                  >
                    <span>Buka Tautan Resmi</span>
                    <ExternalLink size={13} />
                  </a>
                )}
              </div>

              {/* Header Image */}
              {activeArticle.thumbnail && (
                <div style={{ marginBottom: '1.75rem', borderRadius: '12px', overflow: 'hidden', backgroundColor: '#0f172a' }}>
                  <img
                    src={activeArticle.thumbnail}
                    alt={activeArticle.title}
                    style={{ width: '100%', maxHeight: '420px', objectFit: 'contain' }}
                  />
                </div>
              )}

              {/* Article Content (Rendered HTML) */}
              <div
                style={{
                  fontSize: '0.95rem',
                  lineHeight: 1.8,
                  color: '#1e293b',
                }}
                className="article-content"
                dangerouslySetInnerHTML={{ __html: activeArticle.content || activeArticle.shortContent }}
              />

              {/* Footer Modal Actions */}
              <div
                style={{
                  marginTop: '2.5rem',
                  paddingTop: '1.25rem',
                  borderTop: '1px solid #f1f5f9',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '1rem',
                }}
              >
                <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                  Kategori: <strong>{activeArticle.categories?.join(', ')}</strong>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {activeArticle.sourceWeb && (
                    <a
                      href={activeArticle.sourceWeb}
                      target="_blank"
                      rel="noreferrer noopener"
                      style={{
                        padding: '0.5rem 1rem',
                        borderRadius: '8px',
                        backgroundColor: '#006535',
                        color: '#ffffff',
                        fontSize: '0.82rem',
                        fontWeight: 700,
                        textDecoration: 'none',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                      className="hover:bg-[#005028]"
                    >
                      <span>Kunjungi Web Asli</span>
                      <ExternalLink size={14} />
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={() => setActiveArticle(null)}
                    style={{
                      padding: '0.5rem 1rem',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      backgroundColor: '#ffffff',
                      color: '#475569',
                      fontSize: '0.82rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                    className="hover:bg-slate-50"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <style jsx global>{`
        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }
        .article-content p {
          margin-bottom: 1.15rem;
          text-align: justify;
        }
        .article-content img {
          max-width: 100%;
          height: auto;
          border-radius: 8px;
          margin: 1rem 0;
        }
      `}</style>
    </div>
  );
}
