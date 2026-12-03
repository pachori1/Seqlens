async function searchExact(term) {
  const searchUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=nuccore&term=${encodeURIComponent(term)}&retmode=json&retmax=5`;
  const res = await fetch(searchUrl);
  const data = await res.json();
  const ids = data.esearchresult?.idlist || [];
  console.log(`Search "${term}":`, ids);
  if (ids.length > 0) {
    const sumUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=nuccore&id=${ids.join(',')}&retmode=json`;
    const sres = await fetch(sumUrl);
    const sdata = await sres.json();
    for (const id of ids) {
      console.log('  ', id, sdata.result?.[id]?.caption, sdata.result?.[id]?.title, sdata.result?.[id]?.slen);
    }
  }
}

async function main() {
  await searchExact('5369[slen] AND pET');
  await searchExact('5428[slen] AND pcDNA');
  await searchExact('4969[slen] AND pGEX');
  await searchExact('Novagen pET-28a');
  await searchExact('pcDNA3.1(+) complete');
  await searchExact('pGEX-4T-1 vector');
}

main();
