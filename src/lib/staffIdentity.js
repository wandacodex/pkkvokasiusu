export function normalizeNip(value) {
  const nip = String(value ?? '').replace(/\s/g, '');
  return /^(?:\d{14}|\d{16}|\d{18})$/.test(nip) ? nip : '';
}

export function isStaffRole(role) {
  return role === 'ADMIN' || role === 'PEGAWAI';
}
