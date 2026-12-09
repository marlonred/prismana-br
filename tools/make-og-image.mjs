// Gera a imagem padrão de compartilhamento (og:image, 1200x630) em public/img/brand/og-default.jpg.
// Uso: node tools/make-og-image.mjs  (só precisa rodar de novo se mudar a arte ou o texto)
import sharp from 'sharp';

const W = 1200;
const H = 630;
const ART = 'public/img/aniimo/stellarys/prismana.webp';
const OUT = 'public/img/brand/og-default.jpg';

const background = Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#12153a"/><stop offset="0.6" stop-color="#1b1f4b"/><stop offset="1" stop-color="#3b2a7a"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.78" cy="0.5" r="0.45">
      <stop offset="0" stop-color="#b49cff" stop-opacity="0.55"/><stop offset="1" stop-color="#b49cff" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <rect width="${W}" height="${H}" fill="url(#glow)"/>
  <g transform="translate(80 150)">
    <path d="M32 4 58 19v30L32 64 6 49V19Z" fill="#b49cff"/><path d="M32 17 46 25v16L32 49 18 41V25Z" fill="#1b1f4b"/><circle cx="32" cy="33" r="6" fill="#ffd36e"/>
  </g>
  <text x="80" y="300" font-family="Segoe UI, Arial, sans-serif" font-size="96" font-weight="700" fill="#f3eeff" letter-spacing="-2">Prismana BR</text>
  <text x="84" y="370" font-family="Segoe UI, Arial, sans-serif" font-size="40" fill="#ffd36e">Aniimo · Anidex · Tier list · Builds</text>
  <text x="84" y="430" font-family="Segoe UI, Arial, sans-serif" font-size="30" fill="#c9c2ee">PT-BR · English</text>
</svg>`);

const art = await sharp(ART).resize({ height: 600 }).toBuffer();
const { width: artW = 0 } = await sharp(art).metadata();

await sharp(background)
  .composite([{ input: art, left: W - artW - 70, top: 15 }])
  .jpeg({ quality: 86, mozjpeg: true })
  .toFile(OUT);
console.log(`${OUT} gerada (${W}x${H})`);
