const XLSX = require('xlsx');
const path = require('path');

const excelPath = path.join(__dirname, '../public/data/DATA PRESTASI VOKASI.xlsx');
const wb = XLSX.readFile(excelPath);

wb.SheetNames.forEach(name => {
  const ws = wb.Sheets[name];
  const raw = XLSX.utils.sheet_to_json(ws, { header: 1 });
  // header is row 0
  const header = raw[0];
  const dataRows = raw.slice(1).filter(r => {
    // Check if row has any non-empty cell and at least 3 values
    return r && r.filter(c => c !== null && c !== undefined && String(c).trim() !== '').length >= 3;
  });
  console.log(`Sheet "${name}": ${dataRows.length} valid data rows`);
  dataRows.forEach((r, i) => {
    // print first 3 fields of each row
    const summary = r.slice(0, 8).map(c => String(c).replace(/[\r\n]+/g, ' ').trim()).filter(Boolean).slice(0, 4).join(' | ');
    console.log(`  [${i + 1}] ${summary}`);
  });
});
