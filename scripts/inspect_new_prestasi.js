const XLSX = require('xlsx');
const path = require('path');
const fs = require('fs');

const excelPath = path.join(__dirname, '../public/data/DATA PRESTASI VOKASI.xlsx');
console.log('Reading:', excelPath);

const wb = XLSX.readFile(excelPath);
console.log('Sheets:', wb.SheetNames);

for (const name of wb.SheetNames) {
  const ws = wb.Sheets[name];
  const rows = XLSX.utils.sheet_to_json(ws, { defval: '' });
  console.log(`\n=== Sheet: "${name}" (${rows.length} rows) ===`);
  if (rows.length > 0) {
    console.log('Columns:', Object.keys(rows[0]));
    console.log('Sample row 0:', JSON.stringify(rows[0], null, 2));
    if (rows.length > 1) {
      console.log('Sample row 1:', JSON.stringify(rows[1], null, 2));
    }
  }
}
