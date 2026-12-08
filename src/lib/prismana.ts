// "Como obter" a forma Prismana de cada Aniimo: lógica pura sobre src/data/prismana.json.

/** Tipos de obtenção, na ordem em que fazem sentido para o jogador. */
export const OBTAIN_KINDS = ['map', 'event', 'pass', 'achievement', 'collab', 'legendary', 'home', 'seasonal', 'unknown'] as const;
export type ObtainKind = (typeof OBTAIN_KINDS)[number];

export interface ObtainSource { name: string; nameEn?: string; url: string; updated: string }
interface ObtainEntry { kind: ObtainKind; where?: string[]; pact?: boolean; seasonal?: boolean; text?: string; textEn?: string; source: string }
export interface GeneralWay { title: string; titleEn?: string; text: string; textEn?: string; source: string }
export interface PrismanaFile {
  updated: string;
  sources: Record<string, ObtainSource>;
  seasonalNote: string;
  seasonalNoteEn: string;
  general: GeneralWay[];
  aniimo: Record<string, ObtainEntry>;
}

export interface Obtain {
  kind: ObtainKind;
  where: string[];
  pact: boolean;
  seasonal: boolean;
  text?: string;
  textEn?: string;
  source: ObtainSource;
  seasonalNote: { pt: string; en: string };
}

/** Como obter a forma Prismana de um Aniimo; null se não houver registro. */
export function obtainFor(slug: string, file: PrismanaFile): Obtain | null {
  const e = file.aniimo[slug];
  if (!e) return null;
  const source = file.sources[e.source];
  if (!source) return null;
  return {
    kind: e.kind,
    where: e.where ?? [],
    pact: e.pact === true,
    seasonal: e.seasonal === true,
    text: e.text,
    textEn: e.textEn,
    source,
    seasonalNote: { pt: file.seasonalNote, en: file.seasonalNoteEn },
  };
}
