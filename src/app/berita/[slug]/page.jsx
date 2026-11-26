import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  Calendar,
  User,
  ExternalLink,
  Building2,
  Share2,
  Sparkles,
  Newspaper
} from 'lucide-react';
import { fetchBeritaDetail } from '@/src/lib/beritaData';
import UsuMotion from '@/src/components/UsuMotion';

export const revalidate = 300; // Cache 5 menit

export default async function BeritaDetailPage({ params }) {
  const { slug } = params;

  // Coba ambil dari Vokasi, jika tidak ketemu coba dari USU Pusat
  let res = await fetchBeritaDetail(slug, 'FV');
  if (!res.success || !res.data) {
    res = await fetchBeritaDetail(slug, 'USU');
  }

  if (!res.success || !res.data) {
    notFound();
  }

  const article = res.data;

  return (
    <div style={{ backgroundColor: '#f8fafc', minHeight: '100vh', paddingBottom: '6rem' }}>
      {/* Header Banner */}
      <section
        style={{
          position: 'relative',
          paddingTop: '3rem',
          paddingBottom: '4.5rem',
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

        <div className="container" style={{ position: 'relative', zIndex: 10, maxWidth: '960px', margin: '0 auto', paddingLeft: '1rem', paddingRight: '1rem' }}>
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
                <Link href="/berita" style={{ color: 'rgba(255, 255, 255, 0.85)', textDecoration: 'none' }}>
                  <span>Warta & Berita</span>
                </Link>
              </li>
              <li style={{ color: 'rgba(255, 255, 255, 0.5)' }}>/</li>
              <li>
                <span style={{ color: '#ffffff', fontWeight: 600 }}>Detail Artikel</span>
              </li>
            </ol>
          </nav>

          <Link
            href="/berita"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              color: '#ffffff',
              fontSize: '0.86rem',
              fontWeight: 700,
              textDecoration: 'none',
              backgroundColor: 'rgba(255, 255, 255, 0.15)',
              padding: '0.35rem 0.75rem',
              borderRadius: '8px',
              border: '1px solid rgba(255, 255, 255, 0.25)',
              marginBottom: '1rem',
            }}
            className="hover:bg-white/20"
          >
            <ArrowLeft size={16} />
            <span>Kembali ke Indeks Berita</span>
          </Link>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.65rem' }}>
            <span
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                color: '#fef08a',
                fontSize: '0.74rem',
                fontWeight: 700,
                padding: '0.2rem 0.65rem',
                borderRadius: '999px',
              }}
            >
              {article.siteLabel}
            </span>
            <span style={{ color: 'rgba(255, 255, 255, 0.75)', fontSize: '0.8rem' }}>
              • {article.dateFormatted}
            </span>
          </div>

          <h1
            style={{
              color: '#ffffff',
              fontSize: 'clamp(1.5rem, 3.2vw, 2.25rem)',
              fontWeight: 800,
              lineHeight: 1.25,
              margin: '0 0 0.5rem',
              fontFamily: 'Outfit, sans-serif',
            }}
          >
            {article.title}
            <UsuMotion variant="stripe-pri" size="hero" />
          </h1>
        </div>
      </section>

      {/* Main Article Container */}
      <div className="container" style={{ maxWidth: '960px', margin: '-2rem auto 0', position: 'relative', zIndex: 20, paddingLeft: '1rem', paddingRight: '1rem' }}>
        <article
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '20px',
            boxShadow: '0 10px 40px -10px rgba(0, 0, 0, 0.08)',
            padding: 'clamp(1.5rem, 3vw, 2.5rem)',
            border: '1px solid #edf2f7',
          }}
        >
          {/* Metadata Author Bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.75rem',
              padding: '0.85rem 1.25rem',
              backgroundColor: '#f8fafc',
              borderRadius: '12px',
              marginBottom: '2rem',
              fontSize: '0.84rem',
              color: '#475569',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <User size={16} style={{ color: '#006535' }} />
              <span>Penulis: <strong>{article.writer}</strong></span>
              {article.subUnit && (
                <>
                  <span>•</span>
                  <span>{article.subUnit}</span>
                </>
              )}
            </div>

            {article.sourceWeb && (
              <a
                href={article.sourceWeb}
                target="_blank"
                rel="noreferrer noopener"
                style={{
                  color: '#006535',
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  textDecoration: 'none',
                }}
                className="hover:underline"
              >
                <span>Portal Resmi USU</span>
                <ExternalLink size={13} />
              </a>
            )}
          </div>

          {/* Featured Thumbnail */}
          {article.thumbnail && (
            <div style={{ marginBottom: '2rem', borderRadius: '14px', overflow: 'hidden', backgroundColor: '#0f172a' }}>
              <img
                src={article.thumbnail}
                alt={article.title}
                style={{ width: '100%', maxHeight: '480px', objectFit: 'contain' }}
              />
            </div>
          )}

          {/* Article HTML Content */}
          <div
            style={{
              fontSize: '1rem',
              lineHeight: 1.85,
              color: '#1e293b',
            }}
            dangerouslySetInnerHTML={{ __html: article.content || article.shortContent }}
          />

          {/* Bottom Tags & Share */}
          <div
            style={{
              marginTop: '3rem',
              paddingTop: '1.5rem',
              borderTop: '1px solid #f1f5f9',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '1rem',
            }}
          >
            <div style={{ fontSize: '0.82rem', color: '#64748b' }}>
              Kategori: <strong>{article.categories?.join(', ')}</strong>
            </div>

            <Link
              href="/berita"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                padding: '0.55rem 1.15rem',
                borderRadius: '8px',
                backgroundColor: '#006535',
                color: '#ffffff',
                fontSize: '0.85rem',
                fontWeight: 700,
                textDecoration: 'none',
              }}
              className="hover:bg-[#005028]"
            >
              <ArrowLeft size={16} />
              <span>Lihat Berita Lainnya</span>
            </Link>
          </div>
        </article>
      </div>
    </div>
  );
}
