import fs from 'fs';

const html = fs.readFileSync('C:/Users/Work Area/.gemini/antigravity/brain/22ec3ca3-0898-4ab7-bcb0-0ef58615fd28/.system_generated/steps/120/content.md', 'utf8');
const match = html.match(/<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/);
if (match) {
  const data = JSON.parse(match[1]);
  const plasmid = data.props?.pageProps?.plasmid;
  console.log('Plasmid:', plasmid?.name, plasmid?.length, 'Seq len:', plasmid?.sequence?.length);
  console.log('Features count:', plasmid?.features?.length);
  if (plasmid?.features) {
    for (const f of plasmid.features) {
      console.log('  ', f.name, '|', f.type, '|', f.start, '..', f.end, '| dir:', f.direction);
    }
  }
  if (plasmid?.sequence) {
    console.log('First 60 bases:', plasmid.sequence.slice(0, 60));
  }
}
