const XLSX = require('xlsx');
const path = require('path');

const excelPath = path.join(__dirname, '../public/data/DATA PRESTASI VOKASI.xlsx');
const wb = XLSX.readFile(excelPath);

wb.SheetNames.forEach(name => {
  const ws = wb.Sheets[name];
  const raw = XLSX.utils.sheet_to_json(ws, { header: 1 });
  console.log(`\n================ SHEET: ${name} ================`);
  console.log(`Raw row count: ${raw.length}`);
  console.log('Row 0 (Header):', raw[0]);
  if (raw.length > 1) {
    console.log('Row 1:', raw[1]);
  }
  if (raw.length > 2) {
    console.log('Row 2:', raw[2]);
  }
});
