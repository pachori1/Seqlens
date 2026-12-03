async function fetchNCBI(acc) {
  const url = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=nuccore&id=${acc}&rettype=gbwithparts&retmode=text`;
  const res = await fetch(url);
  const text = await res.text();
  console.log(`Fetched ${acc}:`, text.slice(0, 300));
  console.log(`Length of text:`, text.length);
  return text;
}

async function main() {
  await fetchNCBI('U13853'); // pGEX-4T-1
}

main();
