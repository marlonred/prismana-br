// Leitura da Wiki oficial de Aniimo (wiki.aniimo.com, da Pawprint). Funções puras, testadas em
// tests/official.test.mjs. A página é Nuxt: os dados vêm num <script id="__NUXT_DATA__"> no formato
// "devalue" (um array achatado em que objetos apontam para índices do próprio array).

const WRAPPERS = new Set(['ShallowReactive', 'Reactive', 'Ref', 'ShallowRef', 'EmptyRef', 'EmptyShallowRef', 'NuxtError', 'Island']);
const SPECIAL = { '-1': undefined, '-3': NaN, '-4': Infinity, '-5': -Infinity, '-6': -0 };

/** Desfaz o achatamento do devalue. */
export function unflatten(arr) {
  const cache = new Map();
  const h = (i) => {
    if (String(i) in SPECIAL) return SPECIAL[String(i)];
    if (cache.has(i)) return cache.get(i);
    const v = arr[i];
    if (v === null || typeof v !== 'object') { cache.set(i, v); return v; }
    if (Array.isArray(v)) {
      if (typeof v[0] === 'string' && WRAPPERS.has(v[0])) { const r = h(v[1]); cache.set(i, r); return r; }
      if (v[0] === 'Date') { const r = new Date(v[1]); cache.set(i, r); return r; }
      if (v[0] === 'Set' || v[0] === 'Map') { const r = v.slice(1).map(h); cache.set(i, r); return r; }
      const a = []; cache.set(i, a); for (const x of v) a.push(h(x)); return a;
    }
    const o = {}; cache.set(i, o); for (const k of Object.keys(v)) o[k] = h(v[k]); return o;
  };
  return h(0);
}

/** Extrai o payload Nuxt de uma página HTML. */
export function nuxtData(html) {
  const m = html.match(/<script[^>]*id="__NUXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  if (!m) throw new Error('página sem __NUXT_DATA__ (o layout da wiki mudou?)');
  return unflatten(JSON.parse(m[1])).data ?? {};
}

const ROLE_MAP = { 'position-dps': 'dps', 'position-break': 'break', 'position-heal': 'heal', 'position-sup': 'support', 'position-energy': 'regen' };

export const elementKey = (a) => String(a).replace(/^attributes-/, '');
export const roleKey = (p) => ROLE_MAP[p] ?? String(p).replace(/^position-/, '');

export const slugify = (s) =>
  String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** "Highland Form" -> "highland"; "Basic Form" -> "basic". */
export const formKey = (morphology) => slugify(String(morphology).replace(/\s*Form$/i, ''));

const DEFAULT_REGION = 300001;

/** Caminho da página de detalhe: inglês sem prefixo, outras línguas com /<lang>; região padrão omitida. */
export function detailPath({ entryId, morphology, countryId }, lang = 'en') {
  const prefix = lang === 'en' ? '' : `/${lang}`;
  const region = countryId && countryId !== DEFAULT_REGION ? `/${countryId}` : '';
  return `${prefix}/item/${entryId}/${slugify(morphology)}${region}`;
}

/** Lista de entradas da página inicial da wiki (formas Básica e Prismana). */
export function parseList(data) {
  const key = Object.keys(data).find((k) => k.startsWith('aniimo-wiki-list'));
  if (!key) throw new Error('lista de Aniimo não encontrada no payload');
  return data[key].map(({ searchKey: s }) => ({
    entryId: s.entryId,
    sortOrder: s.sortOrder,
    name: s.name,
    image: s.imageUrl,
    countryId: s.countryId,
    description: s.description,
    morphology: s.currentMorphology,
    stage: Number(s.currentStage),
    roles: (s.position || []).map(roleKey),
    elements: (s.attributes || []).map(elementKey),
  }));
}

/** Nomes das regiões (countryId -> nome) do payload da lista. */
export function parseRegions(data) {
  const key = Object.keys(data).find((k) => k.startsWith('aniimo-country-tags'));
  return Object.fromEntries((data[key] || []).map((t) => [Number(t.tagKey), t.name]));
}

function findComponents(components, pred, out = []) {
  for (const c of components || []) {
    if (pred(c)) out.push(c);
    findComponents(c.children, pred, out);
    for (const t of c.props?.tabs || []) findComponents(t.children, pred, out);
  }
  return out;
}

const allComponents = (dirs) => dirs.flatMap((x) => x.components || []);
const circles = (sec) => (sec?.children || []).filter((c) => c.type === 'circle').map(circle).filter((c) => c.name || c.desc);

// As seções são achadas pela estrutura, não pelo título (que vem traduzido em cada língua):
// habitats = seção só com "cápsulas" normais; mobilidade e traço = 1ª e 2ª seções com círculos.
const crumbs = (dirs) => findComponents(allComponents(dirs), (c) => c.type === 'crumbTitle' && !c.props?.useTabs);
const habitatSection = (dirs) =>
  crumbs(dirs).find((c) => c.children?.length && c.children.every((k) => k.type === 'capsule' && k.props?.type === 'normal')) ?? null;
const circleSections = (dirs) => crumbs(dirs).filter((c) => c.children?.some((k) => k.type === 'circle'));
const circle = (c) => ({ name: c.props.descTitle, desc: c.props.descContent, icon: c.props.icon || null });

function evolutionTree(node) {
  if (!node) return null;
  return { name: node.name, icon: node.icon || null, stage: node.stage, children: (node.children || []).map(evolutionTree) };
}

function parseSkills(dirs) {
  const sec = findComponents(allComponents(dirs), (c) => c.type === 'crumbTitle' && c.props?.useTabs)[0];
  return (sec?.props?.tabs || []).flatMap((tab, i) =>
    (tab.children || []).filter((c) => c.type === 'circle').map((c) => ({
      ...circle(c),
      kind: i === 0 ? 'combat' : 'innate',
      power: Number(c.props.source?.power) || null,
      cost: Number(c.props.source?.consume) || 0,
    })),
  );
}

/** Página de detalhe -> dados da forma (atributos, evolução, habitats, habilidades, formas irmãs). */
export function parseDetail(data) {
  const key = Object.keys(data).find((k) => k.startsWith('aniimo-detail'));
  if (!key) throw new Error('detalhe não encontrado no payload');
  const d = data[key];
  const dirs = d.directories || [];
  const sk = d.searchKey || {};
  const info = findComponents(allComponents(dirs), (c) => c.type === 'aniimoInfo')[0]?.props?.formData ?? {};
  const evo = findComponents(allComponents(dirs), (c) => c.type === 'evolution')[0]?.props?.data;
  return {
    name: info.name ?? sk.name,
    entryId: sk.entryId,
    countryId: sk.countryId,
    sortOrder: sk.sortOrder,
    morphology: sk.currentMorphology,
    image: sk.imageUrl ?? info.noGenderImage ?? null,
    description: info.desc ?? sk.description ?? null,
    elements: (info.attributes || sk.attributes || []).map(elementKey),
    roles: (info.position || sk.position || []).map(roleKey),
    stage: Number(info.currentStage ?? sk.currentStage) || null,
    weight: info.weightMax ? { min: info.weightMin, max: info.weightMax } : null,
    genders: info.gender || [],
    // Nomes internos da wiki -> rótulos do jogo: magicAttack é QUEBRA e haste é REGEN.
    stats: info.hp
      ? { hp: info.hp, atk: info.physicalAttack, brk: info.magicAttack, pdef: info.physicalDefense, mdef: info.magicDefense, regen: info.haste, total: info.attributeValue }
      : null,
    evolution: evolutionTree(evo),
    habitats: (habitatSection(dirs)?.children || []).map((c) => c.props?.title).filter(Boolean),
    mobility: circles(circleSections(dirs)[0]),
    traits: circles(circleSections(dirs)[1]),
    skills: parseSkills(dirs),
    forms: (d.morphologyList || []).filter((m) => m.visible !== false).map((m) => ({ entryId: m.entryId, countryId: m.countryId, morphology: m.currentMorphology })),
  };
}

/**
 * A wiki tira da lista as formas Prismana exclusivas de temporada quando a temporada acaba,
 * mas elas continuam existindo no jogo (ovo de presente, retorno futuro). Mantém a forma
 * Prismana da coleta anterior quando a nova não a traz e a arte salva ainda existe.
 * Não altera as listas recebidas; devolve as espécies e os slugs mantidos.
 */
export function keepDroppedPrismana(previous, current, artExists) {
  const before = new Map(previous.map((c) => [c.slug, c.forms?.find((f) => f.key === 'prismana')]));
  const kept = [];
  const creatures = current.map((c) => {
    const old = before.get(c.slug);
    if (!old?.img || c.forms.some((f) => f.key === 'prismana') || !artExists(old.img)) return c;
    kept.push(c.slug);
    return { ...c, forms: [...c.forms, old], hasPrismana: true };
  });
  return { creatures, kept };
}
