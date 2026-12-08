// Coletor da Anidex a partir da wiki da Fandom (aniimo.fandom.com, licença CC BY-SA).
// Uso: npm run collect:wiki
// Saída: src/data/wiki-creatures.json. As artes não são baixadas (o CDN da Fandom recusa
// coletores); elas vêm dos prints do jogo, registrados em src/data/creatures.manual.json, que
// tem prioridade (junção em src/lib/creatures.ts). Não colete do aniidex nem do aniimotools:
// os termos deles proíbem (ver docs/fontes.md).
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseInfobox, creatureFromInfobox, parseImageName, formLabel } from './lib/wiki.mjs';

const API = 'https://aniimo.fandom.com/api.php';
const UA = 'prismana-br-fansite/0.1 (fan site sem fins comerciais)';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'src', 'data', 'wiki-creatures.json');
const PAUSE_MS = 300;
const TIMEOUT_MS = 20_000;
const MAX_ERRORS = 2;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function api(params) {
  const url = API + '?' + new URLSearchParams({ format: 'json', ...params });
  const res = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) throw new Error(`Fandom API ${res.status} em ${url}`);
  await sleep(PAUSE_MS);
  return res.json();
}

/** Percorre uma lista paginada da API (allpages, allimages) até o fim. */
async function listAll(params, key) {
  const out = [];
  let cont = {};
  while (cont) {
    const j = await api({ action: 'query', ...params, ...cont });
    out.push(...j.query[key]);
    cont = j.continue || null;
  }
  return out;
}

const emptyCreature = (slug, nameEn) => ({
  slug, nameEn, number: null, element: null, role: null, stage: null, region: null,
  mobility: null, trait: null, skills: [], habitats: [], forms: [], wikiUrl: null,
});

async function previousCount() {
  try {
    return JSON.parse(await readFile(OUT, 'utf8')).creatures.length;
  } catch {
    return 0; // primeira execução: ainda não há arquivo
  }
}

async function main() {
  const [pages, images] = await Promise.all([
    listAll({ list: 'allpages', apnamespace: '0', aplimit: '500', apfilterredir: 'nonredirects' }, 'allpages'),
    listAll({ list: 'allimages', ailimit: '500' }, 'allimages'),
  ]);
  const creatures = new Map();
  const errors = [];

  for (const { title } of pages) {
    try {
      const j = await api({ action: 'parse', page: title, prop: 'wikitext' });
      const fields = parseInfobox(j.parse?.wikitext?.['*'] || '');
      if (!fields) continue;
      const c = creatureFromInfobox(title, fields);
      const wikiUrl = `https://aniimo.fandom.com/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`;
      creatures.set(c.slug, { ...c, forms: [], wikiUrl });
    } catch (e) {
      errors.push(`${title}: ${e.message}`);
    }
  }

  // A lista de imagens revela quais formas existem (e criaturas que ainda não têm página).
  for (const img of images) {
    const parsed = parseImageName(img.name);
    if (!parsed) continue;
    const { creature, form, name } = parsed;
    if (!creatures.has(creature)) creatures.set(creature, emptyCreature(creature, name));
    const c = creatures.get(creature);
    if (!c.forms.some((f) => f.key === form)) c.forms.push({ key: form, label: formLabel(form), img: null });
  }

  const order = (f) => (f.key === 'basic' ? 0 : f.key === 'prismana' ? 2 : 1);
  const list = [...creatures.values()]
    .map((c) => ({ ...c, forms: [...c.forms].sort((a, b) => order(a) - order(b)) }))
    .sort((a, b) => (a.number ?? 999) - (b.number ?? 999) || a.nameEn.localeCompare(b.nameEn));

  const before = await previousCount();
  const summary = { criaturas: list.length, antes: before, comNumero: list.filter((c) => c.number).length, erros: errors };
  console.log(JSON.stringify(summary, null, 2));

  // Coleta parcial não pode apagar dados bons: com erros demais ou menos criaturas que antes,
  // nada é gravado e o processo sai com erro para a tarefa diária avisar.
  if (errors.length > MAX_ERRORS || list.length < before) {
    console.error('ERRO: coleta incompleta; wiki-creatures.json mantido como estava.');
    process.exitCode = 1;
    return;
  }
  await mkdir(path.dirname(OUT), { recursive: true });
  const payload = { generated: new Date().toISOString(), source: 'aniimo.fandom.com (CC BY-SA)', creatures: list };
  await writeFile(OUT, JSON.stringify(payload, null, 2) + '\n');
}

main().catch((e) => { console.error('ERRO:', e.message); process.exit(1); });
