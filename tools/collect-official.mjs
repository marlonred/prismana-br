// Coletor da Anidex a partir da Wiki oficial de Aniimo (wiki.aniimo.com, Pawprint).
// Uso: npm run collect:official   (opção --fresh ignora o cache de páginas)
// Saída: src/data/creatures.json + artes em public/img/aniimo/ e ícones em public/img/skills/.
// As diretrizes oficiais permitem exibir imagens e dados do jogo em bancos de dados de fã (sem
// oferecer download); o robots.txt da wiki libera o acesso. Pausa entre pedidos para não pesar.
import { readFile, writeFile, mkdir, access, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { nuxtData, parseList, parseRegions, parseDetail, detailPath, formKey, slugify, keepDroppedPrismana } from './lib/official.mjs';

const BASE = 'https://wiki.aniimo.com';
const UA = 'Mozilla/5.0 (compatible; prismana-br-fansite/0.2; site de fã sem fins comerciais)';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = path.join(ROOT, 'tools', 'cache', 'official');
const OUT = path.join(ROOT, 'src', 'data', 'creatures.json');
const PUBLIC = path.join(ROOT, 'public');
const PAUSE_MS = 400;
const TIMEOUT_MS = 25_000;
const CACHE_DAYS = 6;
const MAX_ERRORS = 5;
const FRESH = process.argv.includes('--fresh');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const exists = (p) => access(p).then(() => true, () => false);

async function get(url, type = 'text') {
  const res = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) throw new Error(`${res.status} em ${url}`);
  await sleep(PAUSE_MS);
  return type === 'buffer' ? Buffer.from(await res.arrayBuffer()) : res.text();
}

/** Página -> payload Nuxt, com cache em disco por alguns dias. */
async function page(pathname) {
  const file = path.join(CACHE, (slugify(pathname) || 'home') + '.json');
  if (!FRESH && (await exists(file))) {
    const age = (Date.now() - (await stat(file)).mtimeMs) / 86_400_000;
    if (age < CACHE_DAYS) return JSON.parse(await readFile(file, 'utf8'));
  }
  const data = nuxtData(await get(BASE + pathname));
  await mkdir(CACHE, { recursive: true });
  await writeFile(file, JSON.stringify(data));
  return data;
}

/** Baixa uma imagem oficial e grava em webp (uma vez só). Devolve o caminho público. */
async function saveImage(url, rel, height) {
  if (!url) return null;
  const dest = path.join(PUBLIC, rel);
  if (!(await exists(dest))) {
    const buf = await get(url, 'buffer');
    await mkdir(path.dirname(dest), { recursive: true });
    await sharp(buf).resize({ height, withoutEnlargement: true }).webp({ quality: 88 }).toFile(dest);
  }
  return rel;
}

const iconRel = (url) => `img/skills/${path.basename(new URL(url).pathname).replace(/\.\w+$/, '')}.webp`;
const keyOf = (f) => `${f.entryId}|${f.countryId}|${f.morphology}`;
const speciesOf = (sortOrder) => Math.floor(Number(sortOrder) / 100);
const BASIC = 'Basic Form';

async function collectForms(listEn, errors) {
  const queue = listEn.map((e) => ({ entryId: e.entryId, countryId: e.countryId, morphology: e.morphology }));
  const seen = new Set(queue.map(keyOf));
  const forms = [];
  while (queue.length) {
    const f = queue.shift();
    try {
      const en = parseDetail(await page(detailPath(f, 'en')));
      const pt = parseDetail(await page(detailPath(f, 'pt')));
      forms.push({ ...f, en, pt });
      for (const s of en.forms) if (!seen.has(keyOf(s))) { seen.add(keyOf(s)); queue.push(s); }
    } catch (e) {
      errors.push(`${keyOf(f)}: ${e.message}`);
    }
  }
  return forms;
}

/** Textos em PT casados com os do EN pelo ícone (o ícone é o mesmo nas duas línguas). */
function withPt(listEn, listPt) {
  const ptByIcon = new Map(listPt.filter((x) => x.icon).map((x) => [x.icon, x]));
  return listEn.map((x, i) => {
    const pt = (x.icon && ptByIcon.get(x.icon)) || listPt[i];
    const extra = x.kind ? { kind: x.kind, power: x.power, cost: x.cost } : {};
    return { name: x.name, namePt: pt?.name ?? null, desc: pt?.desc ?? x.desc, descEn: x.desc ?? null, icon: x.icon, ...extra };
  });
}

async function localIcons(list) {
  for (const s of list) s.icon = s.icon ? await saveImage(s.icon, iconRel(s.icon), 64).catch(() => null) : null;
  return list;
}

async function evolution(node) {
  if (!node) return null;
  return {
    name: node.name,
    slug: slugify(node.name),
    stage: node.stage,
    head: node.icon ? await saveImage(node.icon, `img/aniimo/heads/${slugify(node.name)}.webp`, 96).catch(() => null) : null,
    children: await Promise.all((node.children || []).map(evolution)),
  };
}

const formOrder = (f) => (f.morphology === BASIC ? '0' : f.morphology === 'Prismana Form' ? '2' : '1' + f.morphology);

async function buildSpecies(group, regions) {
  const base = group.find((f) => f.morphology === BASIC) ?? group[0];
  const { en, pt } = base;
  const slug = slugify(en.name);
  const forms = [];
  for (const f of [...group].sort((a, b) => formOrder(a).localeCompare(formOrder(b)))) {
    const key = formKey(f.morphology);
    forms.push({
      key,
      label: f.morphology,
      img: await saveImage(f.en.image, `img/aniimo/${slug}/${key}.webp`, 560),
      elements: f.en.elements,
      roles: f.en.roles,
      description: f.pt.description,
      descriptionEn: f.en.description,
      stats: f.en.stats,
    });
  }
  return {
    slug,
    speciesId: speciesOf(en.sortOrder),
    name: en.name,
    namePt: pt.name !== en.name ? pt.name : null,
    dex: { no: Number(base.entryId) < 9000 ? Number(base.entryId) : null, region: base.countryId, regionName: regions[base.countryId] ?? null },
    stage: en.stage,
    elements: en.elements,
    roles: en.roles,
    description: pt.description,
    descriptionEn: en.description,
    stats: en.stats,
    weight: en.weight,
    genders: en.genders,
    habitats: en.habitats,
    mobility: await localIcons(withPt(en.mobility, pt.mobility)),
    traits: await localIcons(withPt(en.traits, pt.traits)),
    skills: await localIcons(withPt(en.skills, pt.skills)),
    evolution: await evolution(en.evolution),
    forms,
    hasPrismana: forms.some((f) => f.key === 'prismana'),
    wikiUrl: BASE + detailPath(base, 'pt'),
  };
}

async function previousCreatures() {
  try { return JSON.parse(await readFile(OUT, 'utf8')).creatures; } catch { return []; }
}

const artExistsSync = (rel) => existsSync(path.join(PUBLIC, rel));

const REGION_ORDER = { 300001: 1, 300301: 2, 1000: 3, 0: 4 };

async function main() {
  const errors = [];
  const listEn = parseList(await page('/'));
  const regions = parseRegions(await page('/pt'));
  const regionsEn = parseRegions(await page('/'));
  const forms = await collectForms(listEn, errors);

  const groups = new Map();
  for (const f of forms) {
    const id = speciesOf(f.en.sortOrder);
    if (!groups.has(id)) groups.set(id, []);
    groups.get(id).push(f);
  }
  const creatures = [];
  for (const group of groups.values()) {
    try { creatures.push(await buildSpecies(group, regions)); } catch (e) { errors.push(`${group[0].en?.name}: ${e.message}`); }
  }
  creatures.sort((a, b) => ((REGION_ORDER[a.dex.region] ?? 9) - (REGION_ORDER[b.dex.region] ?? 9)) || ((a.dex.no ?? 999) - (b.dex.no ?? 999)) || a.name.localeCompare(b.name));

  const previous = await previousCreatures();
  const before = previous.length;
  const { creatures: final, kept } = keepDroppedPrismana(previous, creatures, artExistsSync);
  console.log(JSON.stringify({ especies: final.length, formas: forms.length, antes: before, prismanaMantidas: kept, erros: errors }, null, 2));
  if (errors.length > MAX_ERRORS || final.length < before) {
    console.error('ERRO: coleta incompleta; creatures.json mantido como estava.');
    process.exitCode = 1;
    return;
  }
  const payload = { generated: new Date().toISOString(), source: 'wiki.aniimo.com (Wiki oficial de Aniimo)', regions, regionsEn, creatures: final };
  await writeFile(OUT, JSON.stringify(payload, null, 1) + '\n');
}

main().catch((e) => { console.error('ERRO:', e.message); process.exit(1); });
