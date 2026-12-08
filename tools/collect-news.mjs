// Coleta as notícias mais recentes do site oficial (aniimo.com) em português e inglês.
// Uso: npm run collect:news
// Lê o sitemap (feito para robôs; o robots.txt libera) e abre só as notícias mais novas, com pausa.
// Saída: tools/cache/official-news.json. O site não mostra esse texto: a tarefa diária lê o
// último aviso de atualização (latestPatch) e escreve o resumo em PT-BR e EN em src/data/events.json (campo "patch").
import { writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { nuxtData } from './lib/official.mjs';
import { sitemapIds, htmlToText, latestPatch, pairByTime } from './lib/news.mjs';

const BASE = 'https://www.aniimo.com';
const UA = 'Mozilla/5.0 (compatible; prismana-br-fansite/0.2; site de fã sem fins comerciais)';
const LANGS = { pt: { sitemap: 'pt-PT', prefix: '/pt' }, en: { sitemap: 'en-US', prefix: '' } };
const PER_LANG = 6;
const PAUSE_MS = 400;
const TIMEOUT_MS = 25_000;
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'tools', 'cache', 'official-news.json');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(url) {
  const res = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) throw new Error(`${res.status} em ${url}`);
  await sleep(PAUSE_MS);
  return res.text();
}

/** Abre uma notícia e devolve título, data, tipo, endereço e texto. */
async function article(lang, id) {
  const url = `${BASE}${LANGS[lang].prefix}/newslist/detail/${id}`;
  const data = nuxtData(await get(url));
  const n = Object.entries(data).find(([k]) => k.startsWith('newsData-detail'))?.[1];
  if (!n?.title) throw new Error(`notícia sem dados em ${url} (o layout do site mudou?)`);
  return { id: String(n.id), title: n.title, publishTime: n.publishTime, type: n.informationType, url, text: htmlToText(n.content) };
}

async function collect(lang) {
  const xml = await get(`${BASE}/__sitemap__/${LANGS[lang].sitemap}.xml`);
  const ids = sitemapIds(xml, PER_LANG);
  if (ids.length === 0) throw new Error(`sitemap ${lang} sem notícias (o formato mudou?)`);
  const out = [];
  for (const id of ids) out.push(await article(lang, id));
  return out;
}

async function main() {
  const pt = await collect('pt');
  const en = await collect('en');
  const patchPt = latestPatch(pt);
  const patchEn = patchPt ? pairByTime(patchPt, en) ?? latestPatch(en) : latestPatch(en);
  const brief = ({ text, ...rest }) => rest;
  await mkdir(path.dirname(OUT), { recursive: true });
  await writeFile(OUT, JSON.stringify({ fetched: new Date().toISOString(), items: { pt: pt.map(brief), en: en.map(brief) }, latestPatch: { pt: patchPt, en: patchEn } }, null, 2));
  console.log(`Notícias oficiais: ${pt.length} PT e ${en.length} EN.`);
  console.log(patchPt ? `Último patch: ${patchPt.id} (${patchPt.publishTime}) ${patchPt.title}${patchEn ? ` | EN ${patchEn.id}` : ' | sem par EN'}` : 'Nenhum aviso de atualização entre as notícias recentes.');
}

main().catch((e) => {
  console.error(`ERRO: ${e.message}. Nada gravado; o cache anterior foi mantido.`);
  process.exit(1);
});
