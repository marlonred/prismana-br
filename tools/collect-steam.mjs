// Coleta os anúncios oficiais do Aniimo na Steam (API pública de notícias, appid 4126040).
// Uso: npm run collect:steam
// Saída: tools/cache/steam-news.json (texto bruto em inglês, só para leitura da tarefa diária).
// O site não mostra esse texto: a tarefa diária lê e escreve os resumos em PT-BR em src/data/events.json.
import { writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const APPID = 4126040;
const COUNT = 25;
const OFFICIAL_FEED = 'steam_community_announcements';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'tools', 'cache', 'steam-news.json');

const toText = (bb) =>
  String(bb || '')
    .replace(/\[img\][\s\S]*?\[\/img\]/gi, '')
    .replace(/\{STEAM_CLAN_IMAGE\}[^\s]*/g, '')
    .replace(/\[\/?(?:h\d|b|i|u|list|olist|p|url[^\]]*|table|tr|td|th|\*)\]/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

async function main() {
  const url = `https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?appid=${APPID}&count=${COUNT}&format=json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Steam API ${res.status}`);
  const items = (await res.json()).appnews?.newsitems || [];
  const official = items
    .filter((n) => n.feedname === OFFICIAL_FEED)
    .map((n) => ({
      date: new Date(n.date * 1000).toISOString().slice(0, 10),
      title: n.title,
      url: n.url,
      text: toText(n.contents).slice(0, 6000),
    }));
  await mkdir(path.dirname(OUT), { recursive: true });
  await writeFile(OUT, JSON.stringify({ fetched: new Date().toISOString(), appid: APPID, items: official }, null, 2) + '\n');
  console.log(JSON.stringify({ anuncios: official.length, maisRecente: official[0]?.date, titulos: official.slice(0, 8).map((n) => `${n.date} ${n.title}`) }, null, 2));
  if (!official.length) process.exitCode = 1;
}

main().catch((e) => { console.error('ERRO:', e.message); process.exit(1); });
