const XLSX = require('xlsx');
const path = require('path');
const fs = require('fs');

const wb = XLSX.readFile('E:/WANDA/WANDACODEX/public/data/DATA PRESTASI VOKASI.xlsx');
const cachedPath = 'C:/Users/Wanda Annisa Lubis/.gemini/antigravity/brain/f900e514-1dbd-4845-8135-73f111d1b3f0/scratch/student_photos.json';
const cache = fs.existsSync(cachedPath) ? JSON.parse(fs.readFileSync(cachedPath, 'utf8')) : {};

const allNims = new Set();
const items = [];

wb.SheetNames.forEach(sheet => {
  const ws = wb.Sheets[sheet];
  const rows = XLSX.utils.sheet_to_json(ws, { defval: '' });
  const valid = rows.filter(r => Object.values(r).map(v => String(v).trim()).filter(Boolean).length >= 3);
  
  valid.forEach((r, idx) => {
    let rawNim = '';
    let rawNama = '';
    
    if (sheet === '2022') {
      rawNim = r['NIM'];
      rawNama = r['Nama'];
    } else if (sheet === '2023') {
      rawNim = r['NIM Peserta'];
      rawNama = r['Nama Peserta'];
    } else if (sheet === '2024') {
      rawNim = r['NIM KETUA'];
      rawNama = r['NAMA MAHASISWA'];
    } else if (sheet === '2025') {
      rawNim = r['NIM MAHASISWA'];
      rawNama = r['NAMA MAHASISWA'];
    } else if (sheet === '2026') {
      rawNim = r['NIM'];
      rawNama = r['NAMA MAHASISWA'];
    }
    
    const nimClean = String(rawNim).replace(/[^0-9]/g, '').trim();
    if (nimClean) {
      allNims.add(nimClean);
      items.push({ sheet, idx: idx + 1, rawNama: String(rawNama).trim(), nim: nimClean });
    }
  });
});

console.log(`Total records: ${items.length}`);
console.log(`Unique NIMs: ${allNims.size}`);

const missingNims = [];
allNims.forEach(nim => {
  if (!cache[nim]) {
    missingNims.push(nim);
  }
});

console.log(`Already in cache: ${allNims.size - missingNims.length}`);
console.log(`Need to fetch from Direktori USU: ${missingNims.length}`);
console.log('Missing NIMs:', missingNims);
