async function fetchSummary(ids) {
  const url = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=nuccore&id=${ids.join(',')}&retmode=json`;
  const res = await fetch(url);
  const data = await res.json();
  for (const id of ids) {
    const doc = data.result?.[id];
    console.log(id, doc?.caption, doc?.title, doc?.slen);
  }
}

async function main() {
  console.log('--- pET-28a ---');
  await fetchSummary(['3069582087', '2907502816', '2620122246', '2437749947', '2302469840']);
  console.log('--- pcDNA3.1 ---');
  await fetchSummary(['3353635466', '3353635462', '3328255827', '3328255825', '3328255823']);
  console.log('--- pGEX-4T-1 ---');
  await fetchSummary(['2582643979', '145259569', '19033902', '19033901', '144942403']);
}

main();
