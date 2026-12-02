const directoryOrigin = 'https://direktori.usu.ac.id';

function directoryPhoto(value) {
  if (!value || typeof value !== 'string') return null;
  try {
    const url = new URL(value, directoryOrigin);
    const isUsu = url.hostname === 'usu.ac.id' || url.hostname.endsWith('.usu.ac.id');
    return url.protocol === 'https:' && isUsu && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

async function searchDirectory(kind, nip) {
  const url = new URL('/' + kind + '/search', directoryOrigin);
  url.searchParams.set('q', nip);
  const response = await fetch(url, {
    cache: 'no-store',
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error('Direktori USU tidak tersedia.');
  const result = await response.json();
  if (!result.success || !Array.isArray(result.data)) throw new Error('Respons Direktori USU tidak valid.');
  return result.data.find(person => String(person?.nip ?? '').trim() === nip &&
    typeof person.full_name === 'string' && person.full_name.trim());
}

export async function lookupStaffProfile(nip) {
  const results = await Promise.allSettled(['employee', 'lecturer'].map(kind => searchDirectory(kind, nip)));
  const matches = results.flatMap(result => result.status === 'fulfilled' && result.value ? [result.value] : []);
  const person = matches.find(match => directoryPhoto(match.photo)) || matches[0];
  if (person) {
    return {
      name: person.full_name.trim(),
      unit: person.work_unit_name || person.study_program || '',
      photo: directoryPhoto(person.photo),
    };
  }
  if (results.some(result => result.status === 'rejected')) throw new Error('Direktori USU tidak tersedia.');
  return null;
}
