const fs = require('fs');
const path = require('path');
const { Redis } = require('@upstash/redis');

// 1. Read the newly generated dataset
const jsonPath = 'C:/Users/Wanda Annisa Lubis/.gemini/antigravity/brain/f900e514-1dbd-4845-8135-73f111d1b3f0/scratch/new_prestasi_dataset.json';
if (!fs.existsSync(jsonPath)) {
  console.error('File not found:', jsonPath);
  process.exit(1);
}
const prestasiData = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
console.log(`Loaded ${prestasiData.length} prestasi records from parsed dataset.`);

// 2. Update src/lib/mockData.js
const mockDataPath = path.join(__dirname, '../src/lib/mockData.js');
let mockContent = fs.readFileSync(mockDataPath, 'utf8');

const startMarker = 'export const INITIAL_PRESTASI = [';
const startIdx = mockContent.indexOf(startMarker);
if (startIdx === -1) {
  console.error('Could not find startMarker in mockData.js');
  process.exit(1);
}

// Find the closing bracket followed by semicolon for INITIAL_PRESTASI
const endMarker = '\n// 3. Data Rekapitulasi Statistik Tiap Program Studi';
const endIdx = mockContent.indexOf(endMarker, startIdx);
if (endIdx === -1) {
  console.error('Could not find endMarker in mockData.js');
  process.exit(1);
}

const formattedData = JSON.stringify(prestasiData, null, 2);
const newMockContent = 
  mockContent.substring(0, startIdx) + 
  `export const INITIAL_PRESTASI = ${formattedData};\n` + 
  mockContent.substring(endIdx);

fs.writeFileSync(mockDataPath, newMockContent, 'utf8');
console.log(`Updated src/lib/mockData.js with ${prestasiData.length} records!`);

// 3. Update Upstash Redis
async function syncToRedis() {
  const envPath = path.join(__dirname, '../.env.local');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf8');
    const envLines = envContent.split('\n');
    let redisUrl = '';
    let redisToken = '';
    envLines.forEach(l => {
      const trimmed = l.trim();
      if (trimmed.startsWith('UPSTASH_REDIS_REST_URL=')) {
        redisUrl = trimmed.substring('UPSTASH_REDIS_REST_URL='.length).trim().replace(/^["']|["']$/g, '');
      }
      if (trimmed.startsWith('UPSTASH_REDIS_REST_TOKEN=')) {
        redisToken = trimmed.substring('UPSTASH_REDIS_REST_TOKEN='.length).trim().replace(/^["']|["']$/g, '');
      }
    });

    if (redisUrl && redisToken) {
      console.log('Connecting to Upstash Redis...');
      const redis = new Redis({ url: redisUrl, token: redisToken });
      await redis.set('pkk:prestasi', JSON.stringify(prestasiData));
      console.log('Successfully updated "pkk:prestasi" in Upstash Redis!');
      
      const verify = await redis.get('pkk:prestasi');
      const verifyArray = Array.isArray(verify) ? verify : JSON.parse(verify);
      console.log(`Verified Upstash Redis count: ${verifyArray.length} records.`);
    } else {
      console.warn('Redis credentials not found in .env.local, skipped remote redis update.');
    }
  }
}

syncToRedis().catch(err => {
  console.error('Redis update error:', err);
});
