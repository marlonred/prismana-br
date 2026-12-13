// Ponto único de leitura dos dados do site (usado pelas páginas na hora do build).
import creaturesData from '../data/creatures.json';
import manualData from '../data/creatures.manual.json';
import eventsData from '../data/events.json';
import tierData from '../data/tierlist.json';
import buildsData from '../data/builds.json';
import itemsData from '../data/items.json';
import prismanaData from '../data/prismana.json';
import limitedData from '../data/prismana-limited.json';
import { type Creature, applyManual, hasContent, prismanaArt } from './creatures';
import type { LimitedFile } from './limited';
import type { GameEvent } from './events';
import { type TierSource, consensus } from './tierlist';
import { type ItemsCatalogFile, groupItems, itemUsers } from './items';
import { type Obtain, type PrismanaFile, obtainFor } from './prismana';

// Os iniciais (Helion e Lunara) não têm região na wiki oficial: agrupados como "Iniciais".
const STARTER_REGION = '0';
export const regions: Record<string, string> = { ...(creaturesData.regions as Record<string, string>), [STARTER_REGION]: 'Iniciais' };
export const regionsEn: Record<string, string> = { ...((creaturesData as { regionsEn?: Record<string, string> }).regionsEn ?? {}), [STARTER_REGION]: 'Starters' };
/** Nome da região no idioma pedido. */
export const regionName = (id: number | string, lang: 'pt' | 'en'): string => (lang === 'en' ? regionsEn : regions)[String(id)] ?? '';

export const creatures: Creature[] = (creaturesData.creatures as unknown as Creature[]).map((c) => {
  const withRegion = {
    ...c,
    dex: { ...c.dex, regionName: c.dex.regionName ?? regions[String(c.dex.region)] ?? null },
    mobility: c.mobility.filter(hasContent),
    traits: c.traits.filter(hasContent),
  };
  return applyManual(withRegion, (manualData.creatures as Record<string, Partial<Creature>>)[c.slug]);
});
export const dexGenerated = creaturesData.generated;

const byName = new Map(creatures.map((c) => [c.name.toLowerCase(), c]));
const bySlugEarly = new Map(creatures.map((c) => [c.slug, c]));
/** Acha a criatura pelo nome em inglês (aceita "Nome@prismana"). */
export const findCreature = (name: string): Creature | undefined => byName.get(name.split('@')[0].toLowerCase());

export const events: GameEvent[] = eventsData.items as GameEvent[];
export const news = eventsData.news as (typeof eventsData.news[number] & { officialUrl?: string; officialUrlEn?: string })[];

/** Últimas notas de patch (aviso de atualização do site oficial), resumidas pela tarefa diária. */
export interface PatchNotes {
  id: string; date: string; applies?: string;
  title: string; titleEn?: string; url: string; urlEn?: string;
  points: string[]; pointsEn?: string[];
}
export const patch: PatchNotes | null = (eventsData as { patch?: PatchNotes }).patch ?? null;
/** Central de notícias do site oficial, por idioma. */
export const OFFICIAL_NEWS = { pt: 'https://www.aniimo.com/pt/newslist', en: 'https://www.aniimo.com/newslist' } as const;
export interface SeasonInfo {
  name: string; namePt: string; number: number; part?: number;
  start?: string; end: string; timeNote?: string; timeNoteEn?: string;
}
/** Temporada atual e, quando já anunciada, a próxima. */
export const season = eventsData.season as { current: SeasonInfo; next?: SeasonInfo };
export const dataUpdated = eventsData.updated;

export const tierSources = tierData.sources as TierSource[];
export const tierUpdated = tierData.updated;
/** Nomes que as fontes usam e não são ficha própria: a transformação da Ultimate dos iniciais. */
const TIER_FORM_OF: Record<string, string> = { soleon: 'Helion', fennelun: 'Lunara' };
export const tierEntries = consensus(tierSources).map((e) => {
  const formOf = TIER_FORM_OF[e.name.toLowerCase()];
  return { ...e, formOf, creature: findCreature(formOf ?? e.name) };
});

export type BuildSourceId = keyof typeof buildsData.sources;
export const buildSources = buildsData.sources;
export const teams = buildsData.teams.map((t) => ({
  ...t,
  members: t.members.map(([name, role]) => ({ name: name.split('@')[0], prismana: name.endsWith('@prismana'), role, creature: findCreature(name) })),
}));
export const tips = buildsData.tips as Record<string, { text: string; partners: string[]; source: BuildSourceId }[]>;
export const buildsUpdated = buildsData.updated;

/** Times em que um Aniimo aparece (para a ficha da Anidex). */
export const teamsWith = (name: string) => teams.filter((t) => t.members.some((m) => m.name.toLowerCase() === name.toLowerCase()));

/** Momento do build: o site é regerado todo dia e corrigido no navegador por live-status.ts. */
export const buildTime = new Date();

// Itens transportados (Held Items) indicados para os Aniimo Nova: build do jogo + alternativas da comunidade.
export interface HeldItem { key: string; name: string; namePt: string; base: string; effect: string; img?: string; obtain?: string; obtainEn?: string; season?: number }
export interface ItemSource { name: string; url: string; updated: string }
export interface ItemPick { items: (HeldItem & { baseEn?: string; effectEn?: string })[]; note?: string; noteEn?: string; source: ItemSource & { nameEn?: string } }
type ItemsFile = {
  updated: string;
  imgSource: ItemSource & { nameEn?: string };
  sources: Record<string, ItemSource>;
  catalog: Record<string, Omit<HeldItem, 'key'>>;
  nova: Record<string, { items: string[]; note: string; noteEn?: string; source: string }>;
  alternatives: Record<string, { items: string[]; note?: string; noteEn?: string; source: string }[]>;
};
const itemsFile = itemsData as unknown as ItemsFile;
export const itemsUpdated = itemsFile.updated;
/** De onde vieram os ícones dos itens (crédito na ficha). */
export const itemImgSource = itemsFile.imgSource;
const pick = (slug: string, p: { items: string[]; note?: string; noteEn?: string; source: string }): ItemPick => {
  const src = itemsFile.sources[p.source];
  return {
    items: p.items.map((key) => ({ key, ...itemsFile.catalog[key] })),
    note: p.note,
    noteEn: p.noteEn,
    source: { ...src, url: src.url.replace('<slug>', slug) },
  };
};
// Catálogo completo para /itens/ (EN /en/items/): grupos e, para cada item, os Aniimo que o usam.
export const itemCatalog = itemsFile.catalog as unknown as ItemsCatalogFile['catalog'];
export const itemGroups = groupItems(itemsFile as unknown as ItemsCatalogFile);
const usersByItem = itemUsers(itemsFile as unknown as ItemsCatalogFile);
/** Aniimo que usam o item (com a ficha resolvida), build do jogo primeiro. */
export const itemUsersOf = (key: string) =>
  (usersByItem.get(key) ?? []).flatMap((u) => {
    const c = bySlugEarly.get(u.slug);
    return c ? [{ ...u, creature: c }] : [];
  });
/** Fontes do arquivo de itens que a página cita (indicações e efeitos). */
export const itemSources = itemsFile.sources;

/**
 * Item recomendado e alternativas para um Aniimo; null se não houver registro.
 * Sem build do jogo (Aniimo recente), a primeira indicação da comunidade vira o item principal
 * e `byGame` fica false, para a ficha dizer de onde veio a indicação.
 */
export function heldItemsFor(slug: string): { main: ItemPick; byGame: boolean; alternatives: ItemPick[] } | null {
  const game = itemsFile.nova[slug];
  const community = (itemsFile.alternatives[slug] ?? []).map((a) => pick(slug, a));
  if (game) return { main: pick(slug, game), byGame: true, alternatives: community };
  if (community.length === 0) return null;
  const [first, ...rest] = community;
  return { main: first, byGame: false, alternatives: rest };
}

// "Como obter" a forma Prismana (janela na ficha da Anidex).
const prismanaFile = prismanaData as unknown as PrismanaFile;
/** Como obter a forma Prismana de um Aniimo; null se não houver registro. */
export const prismanaObtain = (slug: string): Obtain | null => obtainFor(slug, prismanaFile);
/** Caminhos que valem para qualquer Prismana (Fluxo, clima, Orbe), com a fonte resolvida. */
export const prismanaWays = prismanaFile.general.map((g) => ({ ...g, source: prismanaFile.sources[g.source] }));

// Prismanas por tempo limitado (página /prismanas-limitadas/ e destaque na home).
export const limited = limitedData as unknown as LimitedFile;
const bySlug = new Map(creatures.map((c) => [c.slug, c]));
/** Aniimo da Anidex pelo slug (undefined se a Wiki ainda não publicou). */
export const creatureBySlug = (slug: string): Creature | undefined => bySlug.get(slug);
/** Nome em inglês: o da Anidex; sem ficha ainda, o slug com inicial maiúscula. */
export const limitedName = (slug: string): string => bySlug.get(slug)?.name ?? slug.charAt(0).toUpperCase() + slug.slice(1);
/** Arte da forma Prismana: a da Anidex quando a Wiki publicar; até lá, o recorte da prévia oficial. */
export function limitedArt(slug: string): string | null {
  const c = bySlug.get(slug);
  return (c && prismanaArt(c)) ?? limited.art[slug] ?? null;
}
