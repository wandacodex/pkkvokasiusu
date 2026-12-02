'use client';

import { useEffect, useState } from 'react';
import { signIn, useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { isStaffRole, normalizeNip } from '@/src/lib/staffIdentity';
import LoginExperience from './LoginExperience';

export default function UnifiedLoginPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const [nip, setNip] = useState('');
  const [credential, setCredential] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [lookup, setLookup] = useState(null);
  const cleanNip = normalizeNip(nip);
  const staff = isStaffRole(session?.user?.role);

  useEffect(() => {
    if (staff) router.replace('/kelola');
  }, [staff, router]);

  useEffect(() => {
    if (!cleanNip) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      let profile = null;
      try {
        const response = await fetch('/api/nip-check', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nip: cleanNip }),
          signal: controller.signal,
        });
        if (response.ok) profile = (await response.json()).data;
      } catch {
        // The directory preview does not determine whether an account can sign in.
      }
      if (!controller.signal.aborted) setLookup({ nip: cleanNip, profile });
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [cleanNip]);

  async function handleLogin(event) {
    event.preventDefault();
    setErrorMsg('');
    if (!cleanNip) {
      setErrorMsg('Masukkan NIP yang terdiri dari 14, 16, atau 18 digit.');
      return;
    }
    if (!credential.trim()) {
      setErrorMsg('Masukkan tanggal lahir atau kata sandi.');
      return;
    }

    setIsLoading(true);
    try {
      const result = await signIn('credentials', {
        username: cleanNip,
        password: credential.trim(),
        redirect: false,
      });
      if (result?.ok && !result.error) {
        router.replace('/kelola');
        router.refresh();
        return;
      }
      setErrorMsg('NIP atau kredensial tidak sesuai dengan akun pengelola.');
    } catch {
      setErrorMsg('Koneksi bermasalah. Silakan coba lagi.');
    }
    setIsLoading(false);
  }

  const currentLookup = cleanNip && lookup?.nip === cleanNip ? lookup : null;

  return (
    <LoginExperience
      nip={nip}
      credential={credential}
      profile={currentLookup?.profile}
      checking={Boolean(cleanNip && !currentLookup)}
      profileUnavailable={Boolean(currentLookup && !currentLookup.profile)}
      isLoading={isLoading}
      errorMsg={errorMsg}
      onNipChange={value => { setNip(value); setErrorMsg(''); }}
      onCredentialChange={value => { setCredential(value); setErrorMsg(''); }}
      onSubmit={handleLogin}
    />
  );
}
