import fs from 'fs';

const html = fs.readFileSync('C:/Users/Work Area/.gemini/antigravity/brain/22ec3ca3-0898-4ab7-bcb0-0ef58615fd28/.system_generated/steps/108/content.md', 'utf8');
const match = html.match(/<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/);
if (match) {
  const data = JSON.parse(match[1]);
  console.log('pageProps:', JSON.stringify(data.props?.pageProps).slice(0, 1000));
}
