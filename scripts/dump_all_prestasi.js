const XLSX = require('xlsx');
const path = require('path');

const wb = XLSX.readFile('E:/WANDA/WANDACODEX/public/data/DATA PRESTASI VOKASI.xlsx');

wb.SheetNames.forEach(sheet => {
  const ws = wb.Sheets[sheet];
  const rows = XLSX.utils.sheet_to_json(ws, { defval: '' });
  // Filter out completely empty rows
  const valid = rows.filter(r => {
    const vals = Object.values(r).map(v => String(v).trim()).filter(Boolean);
    return vals.length >= 3;
  });
  console.log(`\n================== SHEET ${sheet} (${valid.length} items) ==================`);
  valid.forEach((r, idx) => {
    console.log(`\n--- Item ${idx + 1} (${sheet}) ---`);
    for (const [k, v] of Object.entries(r)) {
      if (k.startsWith('__EMPTY')) continue;
      if (String(v).trim() !== '') {
        console.log(`  ${k}: ${String(v).replace(/[\r\n]+/g, ' ').substring(0, 120)}`);
      }
    }
  });
});
