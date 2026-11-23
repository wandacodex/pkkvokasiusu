import Credentials from 'next-auth/providers/credentials';
const CredentialsProvider = Credentials.default || Credentials;
import { authenticateUser } from './userData.js';

export const authOptions = {
  providers: [
    CredentialsProvider({
      id: 'credentials',
      name: 'Portal Masuk Vokasi USU',
      credentials: {
        username: { label: 'Username / Email / NIM / NIP', type: 'text', placeholder: 'NIM, NIP, atau Email resmi USU' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const { username, password } = credentials || {};
        if (!username || !password) return null;

        const result = await authenticateUser(username, password);
        if (!result.success || !result.user) {
          throw new Error(result.error || 'Kredensial login tidak valid.');
        }

        const user = result.user;
        return {
          id: user.id,
          name: user.name,
          email: user.email || `${user.username}@vokasi.usu.ac.id`,
          role: user.role, // 'ADMIN' | 'PEGAWAI' | 'MAHASISWA'
          category: user.category, // 'admin' | 'pegawai' | 'mahasiswa'
          prodi: user.prodi || null, // null for ADMIN, specific prodi for PEGAWAI / MAHASISWA
          nim: user.nim || null,
          nip: user.nip || null,
          photo: user.photo || null,
          angkatan: user.angkatan || null,
          statusMahasiswa: user.statusMahasiswa || 'active',
          isAlumni: Boolean(user.isAlumni),
          tanggalLahir: user.tanggalLahir || null,
          fakultas: user.fakultas || 'Fakultas Vokasi Universitas Sumatera Utara',
        };
      },
    }),
  ],
  pages: {
    signIn: '/login',
    error: '/login',
  },
  session: {
    strategy: 'jwt',
    maxAge: 8 * 60 * 60, // 8 jam batas sesi kerja aman (OWASP standard)
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.category = user.category;
        token.prodi = user.prodi;
        token.nim = user.nim;
        token.nip = user.nip;
        token.photo = user.photo;
        token.angkatan = user.angkatan;
        token.statusMahasiswa = user.statusMahasiswa;
        token.isAlumni = user.isAlumni;
        token.tanggalLahir = user.tanggalLahir;
        token.fakultas = user.fakultas;
      }
      return token;
    },
    async session({ session, token }) {
      if (session?.user) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.category = token.category;
        session.user.prodi = token.prodi;
        session.user.nim = token.nim;
        session.user.nip = token.nip;
        session.user.photo = token.photo;
        session.user.angkatan = token.angkatan;
        session.user.statusMahasiswa = token.statusMahasiswa;
        session.user.isAlumni = token.isAlumni;
        session.user.tanggalLahir = token.tanggalLahir;
        session.user.fakultas = token.fakultas;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET || 'vokasi-usu-pkk-secret-key-2026-super-secure-token',
};
