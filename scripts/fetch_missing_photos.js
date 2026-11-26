const fs = require('fs');
const path = require('path');

const cachedPath = 'C:/Users/Wanda Annisa Lubis/.gemini/antigravity/brain/f900e514-1dbd-4845-8135-73f111d1b3f0/scratch/student_photos.json';
const photoMap = fs.existsSync(cachedPath) ? JSON.parse(fs.readFileSync(cachedPath, 'utf8')) : {};

const missingNims = [
  '192408041', '202101004', '212600033',
  '222103021', '212101027', '232401006',
  '212202022', '212103058', '222202011',
  '222600043', '222600070', '222102010',
  '222102058', '222411017', '231703053',
  '202407075', '202600049', '222101043',
  '232711010', '231707012', '251753106',
  '241753026', '241753044', '251753014',
  '241753003', '241753006', '241754074',
  '241754028', '241754075', '251756035',
  '241706076', '231714017', '241754022',
  '241754069'
];

async function fetchMissing() {
  console.log(`Starting to fetch ${missingNims.length} students from Direktori USU...`);
  const batchSize = 5;
  for (let i = 0; i < missingNims.length; i += batchSize) {
    const batch = missingNims.slice(i, i + batchSize);
    await Promise.all(batch.map(async (nim) => {
      try {
        const res = await fetch(`https://direktori.usu.ac.id/student/search?q=${encodeURIComponent(nim)}`);
        const json = await res.json();
        if (json.data && json.data.length > 0) {
          const s = json.data[0];
          photoMap[nim] = {
            photo: s.photo || null,
            officialName: s.name,
            faculty: s.faculty_name,
            major: s.major_name,
            status: s.status
          };
          console.log(`[FOUND] ${nim}: ${s.name} (${s.major_name}) - Photo: ${Boolean(s.photo)}`);
        } else {
          console.log(`[NOT FOUND] ${nim}`);
          photoMap[nim] = null;
        }
      } catch (err) {
        console.error(`[ERROR] ${nim}: ${err.message}`);
        photoMap[nim] = null;
      }
    }));
    await new Promise(r => setTimeout(r, 400));
  }
  
  fs.writeFileSync(cachedPath, JSON.stringify(photoMap, null, 2), 'utf8');
  console.log('Saved updated student_photos.json! Total cached:', Object.keys(photoMap).length);
}

fetchMissing();
