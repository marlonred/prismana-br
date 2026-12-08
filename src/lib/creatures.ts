// Modelo da Anidex (dados da Wiki oficial, gerados por tools/collect-official.mjs) e rótulos em PT-BR
// iguais aos do jogo. Funções puras: testadas em tests/logic.test.mjs.

export type ElementKey = 'holy' | 'fire' | 'ice' | 'dark' | 'electric' | 'grass' | 'water' | 'rock' | 'wind';
export type RoleKey = 'dps' | 'heal' | 'support' | 'break' | 'regen';

export interface Stats { hp: number; atk: number; brk: number; pdef: number; mdef: number; regen: number; total: number }
export interface Ability { name: string; namePt: string | null; desc: string; icon: string | null; kind?: 'combat' | 'innate'; power?: number | null; cost?: number }
export interface EvoNode { name: string; slug: string; stage: number; head: string | null; children: EvoNode[] }
export interface Form { key: string; label: string; img: string | null; elements: string[]; roles: string[]; description: string | null; stats: Stats | null }

export interface Creature {
  slug: string;
  speciesId: number;
  name: string;
  namePt: string | null;
  dex: { no: number | null; region: number; regionName: string | null };
  stage: number;
  elements: string[];
  roles: string[];
  description: string | null;
  descriptionEn?: string | null;
  stats: Stats | null;
  weight: { min: number; max: number } | null;
  genders: string[];
  habitats: string[];
  mobility: Ability[];
  traits: Ability[];
  skills: Ability[];
  evolution: EvoNode | null;
  forms: Form[];
  hasPrismana: boolean;
  wikiUrl: string;
  /** Campos conferidos à mão (prints), vindos de creatures.manual.json. */
  sparkling?: string[];
  note?: string;
}

// Rótulos e cores oficiais (os mesmos da wiki do jogo em português).
export const ELEMENTS: Record<ElementKey, { pt: string; color: string }> = {
  holy: { pt: 'Luz', color: '#f6a93c' },
  fire: { pt: 'Fogo', color: '#e26161' },
  ice: { pt: 'Gelo', color: '#45c1d6' },
  dark: { pt: 'Trevas', color: '#a373d2' },
  electric: { pt: 'Elétrico', color: '#e0c21a' },
  grass: { pt: 'Grama', color: '#51b17a' },
  water: { pt: 'Água', color: '#529de7' },
  rock: { pt: 'Rocha', color: '#bea77b' },
  wind: { pt: 'Vento', color: '#2a52be' },
};
export const ELEMENT_ORDER = Object.keys(ELEMENTS) as ElementKey[];

export const ROLES: Record<RoleKey, string> = { dps: 'DPS', heal: 'Cura', support: 'Suporte', break: 'Quebra', regen: 'Regen' };
export const ROLE_ORDER = Object.keys(ROLES) as RoleKey[];

export const STAGES: Record<number, string> = { 1: 'Lumin', 2: 'Gamma', 3: 'Nova', 4: 'Lendário' };

export const STAT_LABELS: [keyof Omit<Stats, 'total'>, string][] = [
  ['hp', 'PV'], ['atk', 'ATQ'], ['brk', 'QUEBRA'], ['pdef', 'DEF F.'], ['mdef', 'DEF M.'], ['regen', 'REGEN.'],
];

const FALLBACK_COLOR = '#b49cff';
export const elementPt = (e: string): string => ELEMENTS[e as ElementKey]?.pt ?? e;
export const elementColor = (e: string | undefined): string => (e && ELEMENTS[e as ElementKey]?.color) || FALLBACK_COLOR;
export const rolePt = (r: string): string => ROLES[r as RoleKey] ?? r;
export const stagePt = (s: number): string => STAGES[s] ?? `Estágio ${s}`;

/** "Highland Form" -> "Forma de Planalto" quando conhecido; senão mantém o nome oficial em inglês. */
const FORM_PT: Record<string, string> = {
  basic: 'Básica', prismana: 'Prismana', highland: 'Planalto', timberline: 'Arbórea', beach: 'Praia', mountain: 'Montanha',
  nighttime: 'Noturna', thunderstorm: 'Tempestade', rainfall: 'Chuva', forest: 'Floresta', grassland: 'Campina',
  plateau: 'Platô', mudflat: 'Lamaçal', bay: 'Baía', regional: 'Regional', snowfield: 'Neve', flowerfield: 'Campo Florido',
  cloudmist: 'Névoa', towerwood: 'Bosque Alto', tempest: 'Vendaval', waterfall: 'Cachoeira',
};
export const formPt = (key: string, label: string): string => FORM_PT[key] ?? label.replace(/\s*Form$/i, '');

/** A wiki às vezes devolve círculos vazios (sem nome nem texto): não contam como habilidade. */
export const hasContent = (a: Ability): boolean => Boolean(a.name?.trim() || a.desc?.trim());

const isFilled = (v: unknown) => v !== undefined && v !== null && !(Array.isArray(v) && v.length === 0);

/** Aplica os campos conferidos à mão (manual vence campo a campo, sem apagar o resto). */
export function applyManual(c: Creature, manual: Partial<Creature> | undefined): Creature {
  if (!manual) return c;
  return { ...c, ...Object.fromEntries(Object.entries(manual).filter(([, v]) => isFilled(v))) };
}

export const mainArt = (c: Creature): string | null => c.forms.find((f) => f.key === 'basic')?.img ?? c.forms[0]?.img ?? null;
export const prismanaArt = (c: Creature): string | null => c.forms.find((f) => f.key === 'prismana')?.img ?? null;

/** Retrato redondo (da árvore de evolução oficial); sem retrato, usa a arte principal. */
export function headOf(c: Creature): string | null {
  const find = (n: EvoNode | null): EvoNode | null => (!n ? null : n.slug === c.slug ? n : n.children.map(find).find(Boolean) ?? null);
  return find(c.evolution)?.head ?? mainArt(c);
}

/** Minúsculas sem acento, para a busca achar "Água" digitando "agua". */
export const foldText = (s: string): string => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export const serial = (n: number | null): string => (n == null ? '—' : String(n).padStart(3, '0'));

/** Lista plana da árvore de evolução, por estágio (para desenhar a linha). */
export function evolutionStages(root: EvoNode | null): EvoNode[][] {
  const out: EvoNode[][] = [];
  const walk = (n: EvoNode, depth: number) => {
    (out[depth] ??= []).push(n);
    n.children.forEach((k) => walk(k, depth + 1));
  };
  if (root) walk(root, 0);
  return out;
}
