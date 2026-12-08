// Ponto único de leitura dos dados do site (usado pelas páginas na hora do build).
import wikiData from '../data/wiki-creatures.json';
import manualData from '../data/creatures.manual.json';
import eventsData from '../data/events.json';
import { type Creature, mergeAll } from './creatures';
import type { GameEvent } from './events';

export const creatures: Creature[] = mergeAll(
  wikiData.creatures as Creature[],
  manualData.creatures as Record<string, Partial<Creature>>,
);

export const events: GameEvent[] = eventsData.items as GameEvent[];
export const news = eventsData.news;
export const season = eventsData.season;
export const dataUpdated = eventsData.updated;

/** Momento do build: o site é regerado todo dia e corrigido no navegador por live-status.ts. */
export const buildTime = new Date();
