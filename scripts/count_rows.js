const XLSX = require('xlsx');
const path = require('path');

const excelPath = path.join(__dirname, '../public/data/DATA PRESTASI VOKASI.xlsx');
const wb = XLSX.readFile(excelPath);

let total = 0;
wb.SheetNames.forEach(sheetName => {
  const ws = wb.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json(ws, { defval: '' });
  console.log(`Sheet "${sheetName}": ${rows.length} rows`);
  total += rows.length;
});
console.log(`TOTAL ROWS ACROSS ALL SHEETS: ${total}`);
