// Prismanas por tempo limitado: lógica pura sobre src/data/prismana-limited.json (testada em tests/limited.test.mjs).
import { statusOf } from './events.ts';

export interface LimitedSource { name: string; nameEn?: string; url: string; urlEn?: string; updated: string }

/** Uma semana (fase) do evento rotativo. aniimo vazio = fase sem Prismana sazonal. */
export interface Phase {
  start: string; end: string;
  aniimo: string[]; where: string[];
  label?: string; labelEn?: string;
  note?: string; noteEn?: string;
}

export interface Rotation {
  eventSlug: string; requirement: string; requirementEn: string;
  how: string; howEn: string; tip: string; tipEn: string;
  servers: string; serversEn: string; endNote: string; endNoteEn: string;
  source: string; phases: Phase[];
}

export interface SeasonPrismana {
  slug: string; name: string; start: string; end: string;
  label: string; labelEn: string; how: string; howEn: string;
  paid: boolean; source: string;
}

export interface Gift {
  date: string; title: string; titleEn: string; text: string; textEn: string;
  optionsNote: string; optionsNoteEn: string; options: string[]; source: string;
}

export interface LimitedFile {
  updated: string;
  sources: Record<string, LimitedSource>;
  rotation: Rotation;
  season: SeasonPrismana[];
  gift: Gift;
  art: Record<string, string>;
}

export interface Spotlight { phase: Phase; status: 'ativo' | 'em-breve' }

/** Fase com Prismana que está valendo agora; se nenhuma, a próxima. null depois do evento. */
export function spotlight(phases: readonly Phase[], now: Date): Spotlight | null {
  const withPrismana = phases.filter((p) => p.aniimo.length > 0);
  const live = withPrismana.find((p) => statusOf(p, now) === 'ativo');
  if (live) return { phase: live, status: 'ativo' };
  const next = withPrismana.find((p) => statusOf(p, now) === 'em-breve');
  return next ? { phase: next, status: 'em-breve' } : null;
}

/** As Prismanas do rodízio, na ordem em que aparecem, sem repetir. */
export const rotationAniimo = (phases: readonly Phase[]): string[] => [...new Set(phases.flatMap((p) => p.aniimo))];

/** Todas as janelas em que uma Prismana aparece (a semana dela e a repescagem). */
export const windowsFor = (slug: string, phases: readonly Phase[]): Phase[] => phases.filter((p) => p.aniimo.includes(slug));
