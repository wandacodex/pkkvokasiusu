'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import UsuMotion from '@/src/components/UsuMotion';

export default function MahasiswaRootPage() {
  const router = useRouter();
  const { data: session, status } = useSession();

  useEffect(() => {
    if (status === 'authenticated' && session?.user?.role === 'MAHASISWA') {
      router.replace('/mahasiswa/dashboard');
    } else if (status !== 'loading') {
      router.replace('/');
    }
  }, [status, session, router]);

  return (
    <div className="usu-redirect-status" style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ color: 'var(--usu-brand)', fontWeight: 600 }}>Mengarahkan ke Portal Mahasiswa...<UsuMotion variant="circle-pri" size="small" /></p>
    </div>
  );
}
