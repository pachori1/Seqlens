import fs from 'fs';
import path from 'path';

async function fetchNCBI(acc) {
  const url = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=nuccore&id=${acc}&rettype=gbwithparts&retmode=text`;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    if (text.includes('Error:') || text.includes('Cannot process ID')) {
      throw new Error(`NCBI error: ${text.slice(0, 100)}`);
    }
    return text;
  } catch (e) {
    console.error(`Failed to fetch ${acc}:`, e.message);
    return null;
  }
}

async function main() {
  const pUC19 = await fetchNCBI('L09137');
  console.log('pUC19 fetched:', !!pUC19, pUC19?.length);
  const pBR322 = await fetchNCBI('J01749');
  console.log('pBR322 fetched:', !!pBR322, pBR322?.length);
  const pACYC184 = await fetchNCBI('X06403');
  console.log('pACYC184 fetched:', !!pACYC184, pACYC184?.length);
  const pBluescript = await fetchNCBI('X52328');
  console.log('pBluescript fetched:', !!pBluescript, pBluescript?.length);
}

main();
