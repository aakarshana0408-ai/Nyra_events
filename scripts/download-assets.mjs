import { mkdir, writeFile } from 'node:fs/promises';

await mkdir('public/images', { recursive: true });
await mkdir('public/fonts', { recursive: true });
if (!process.argv.includes('--licenses-only')) {
const assets = {
  'wedding.jpg': 'https://images.unsplash.com/photo-1587271407850-8d438ca9fdf2?auto=format&fit=crop&w=2200&q=85',
  'haldi.jpg': 'https://images.pexels.com/photos/31002035/pexels-photo-31002035.jpeg?auto=compress&cs=tinysrgb&w=1400',
  'celebration.jpg': 'https://images.pexels.com/photos/33331302/pexels-photo-33331302.jpeg?auto=compress&cs=tinysrgb&w=1400',
  'private.jpg': 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1600&q=85',
  'corporate.jpg': 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1600&q=85',
  'details.jpg': 'https://images.unsplash.com/photo-1478146896981-b80fe463b330?auto=format&fit=crop&w=1400&q=85',
  'garden.jpg': 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1400&q=85',
};
await Promise.all(Object.entries(assets).map(async ([name, url]) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${name}: ${response.status}`);
  await writeFile(`public/images/${name}`, Buffer.from(await response.arrayBuffer()));
  console.log(`Saved ${name}`);
}));
const cssResponse = await fetch('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=DM+Sans:wght@400;500;600&display=swap', {
  headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36' },
});
if (!cssResponse.ok) throw new Error(`Fonts: ${cssResponse.status}`);
let css = await cssResponse.text();
const urls = [...new Set([...css.matchAll(/url\((https[^)]+)\)/g)].map(match => match[1]))];
await Promise.all(urls.map(async (url, i) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Font ${i}: ${response.status}`);
  const name = `font-${i}.woff2`;
  await writeFile(`public/fonts/${name}`, Buffer.from(await response.arrayBuffer()));
  css = css.replaceAll(url, `/fonts/${name}`);
}));
await writeFile('public/fonts/fonts.css', css);
console.log('Saved local fonts');
}
for (const [name, url] of Object.entries({
  'OFL-Cormorant.txt': 'https://raw.githubusercontent.com/google/fonts/main/ofl/cormorantgaramond/OFL.txt',
  'OFL-DM-Sans.txt': 'https://raw.githubusercontent.com/google/fonts/main/ofl/dmsans/OFL.txt',
})) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Licence: ${response.status}`);
  await writeFile(`public/fonts/${name}`, await response.text());
  console.log(`Saved ${name}`);
}
