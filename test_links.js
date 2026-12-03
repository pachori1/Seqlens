import fs from 'fs';

const html = fs.readFileSync('C:/Users/Work Area/.gemini/antigravity/brain/22ec3ca3-0898-4ab7-bcb0-0ef58615fd28/.system_generated/steps/120/content.md', 'utf8');
console.log('HTML length:', html.length);
const matches = html.match(/https:\/\/[^"'\s]+\.dna/g);
console.log('.dna matches:', matches);
const matchesZip = html.match(/https:\/\/[^"'\s]+\.zip/g);
console.log('.zip matches:', matchesZip);
