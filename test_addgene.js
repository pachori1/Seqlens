async function fetchAddgeneSeq(addgeneId) {
  // Try fetching sequence from Addgene or NCBI
  const urls = [
    `https://media.addgene.org/snapgene-media/v1.0/sequences/${addgeneId}/addgene-plasmid-${addgeneId}-sequence-${addgeneId}.gbk`,
    `https://media.addgene.org/snapgene-media/v1.0/sequences/${addgeneId}/addgene-plasmid-${addgeneId}-sequence.gbk`
  ];
  for (const url of urls) {
    try {
      const res = await fetch(url);
      if (res.ok) {
        const text = await res.text();
        console.log(`Found Addgene ${addgeneId}:`, text.length);
        return text;
      }
    } catch (e) {}
  }
  console.log(`Addgene ${addgeneId} not found on media`);
  return null;
}

async function main() {
  await fetchAddgeneSeq('69864'); // pET-28a
  await fetchAddgeneSeq('138209'); // pcDNA3.1
  await fetchAddgeneSeq('27452'); // pGEX-4T-1
}

main();
