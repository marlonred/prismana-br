// Ponto único de leitura dos dados do site (usado pelas páginas na hora do build).
import creaturesData from '../data/creatures.json';
import manualData from '../data/creatures.manual.json';
import eventsData from '../data/events.json';
import tierData from '../data/tierlist.json';
import buildsData from '../data/builds.json';
import { type Creature, applyManual } from './creatures';
import type { GameEvent } from './events';
import { type TierSource, consensus } from './tierlist';

// Os iniciais (Helion e Lunara) não têm região na wiki oficial: agrupados como "Iniciais".
const STARTER_REGION = '0';
export const regions: Record<string, string> = { ...(creaturesData.regions as Record<string, string>), [STARTER_REGION]: 'Iniciais' };

export const creatures: Creature[] = (creaturesData.creatures as unknown as Creature[]).map((c) => {
  const withRegion = { ...c, dex: { ...c.dex, regionName: c.dex.regionName ?? regions[String(c.dex.region)] ?? null } };
  return applyManual(withRegion, (manualData.creatures as Record<string, Partial<Creature>>)[c.slug]);
});
export const dexGenerated = creaturesData.generated;

const byName = new Map(creatures.map((c) => [c.name.toLowerCase(), c]));
/** Acha a criatura pelo nome em inglês (aceita "Nome@prismana"). */
export const findCreature = (name: string): Creature | undefined => byName.get(name.split('@')[0].toLowerCase());

export const events: GameEvent[] = eventsData.items as GameEvent[];
export const news = eventsData.news;
export const season = eventsData.season;
export const dataUpdated = eventsData.updated;

export const tierSources = tierData.sources as TierSource[];
export const tierUpdated = tierData.updated;
export const tierEntries = consensus(tierSources).map((e) => ({ ...e, creature: findCreature(e.name) }));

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
