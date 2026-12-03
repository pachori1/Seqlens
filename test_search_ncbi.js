async function searchNCBI(term) {
  const searchUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=nuccore&term=${encodeURIComponent(term)}&retmode=json&retmax=5`;
  const res = await fetch(searchUrl);
  const data = await res.json();
  console.log(`Search "${term}":`, data.esummaryresult || data.esearchresult?.idlist);
  return data.esearchresult?.idlist;
}

async function main() {
  await searchNCBI('pET-28a');
  await searchNCBI('pcDNA3.1');
  await searchNCBI('pGEX-4T-1');
  await searchNCBI('pBluescript II SK');
}

main();
