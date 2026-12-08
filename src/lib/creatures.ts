// Junta os dados da wiki com os conferidos em prints e traduz os rótulos para PT-BR.
// Funções puras: testadas em tests/creatures.test.mjs.

export interface Form { key: string; label: string; img: string | null }
export interface Stats { hp: number; atk: number; pdef: number; regen: number; mdef: number; brk: number }
export interface Creature {
  slug: string;
  nameEn: string;
  namePt?: string | null;
  number: number | null;
  element: string | null;
  role: string | null;
  stage: string | null;
  region: string | null;
  mobility: string | null;
  trait: string | null;
  skills: string[];
  habitats: string[];
  forms: Form[];
  wikiUrl: string | null;
  stats?: Stats | null;
  sparkling?: boolean | null;
  description?: string | null;
  verifiedAt?: string | null;
}

// Rótulos em PT-BR. Fogo/Água/Planta/Terra/Gelo seguem a tradução oficial do jogo; os demais
// são provisórios até serem conferidos num print (marcados com `provisional`).
export const ELEMENTS: Record<string, { pt: string; color: string; provisional?: boolean }> = {
  Fire: { pt: 'Fogo', color: '#FF7A4D' },
  Water: { pt: 'Água', color: '#4DB8FF' },
  Grass: { pt: 'Planta', color: '#6BD66B' },
  Earth: { pt: 'Terra', color: '#C99A5B' },
  Rock: { pt: 'Terra', color: '#C99A5B' },
  Ice: { pt: 'Gelo', color: '#8FE6FF' },
  Electric: { pt: 'Elétrico', color: '#FFE04D', provisional: true },
  Wind: { pt: 'Vento', color: '#9DF2C9', provisional: true },
  Dark: { pt: 'Sombrio', color: '#9A7BFF', provisional: true },
  Holy: { pt: 'Luz', color: '#FFF1B8', provisional: true },
};

export const ROLES: Record<string, string> = { DPS: 'DPS', Tank: 'Tanque', Support: 'Suporte', BREAK: 'Ruptura', Break: 'Ruptura', Healer: 'Cura' };
export const STAGES: Record<string, string> = { Lumin: 'Lúmin', Gamma: 'Gama', Nova: 'Nova' };

const FALLBACK_COLOR = '#B49CFF';
export const elementPt = (e: string | null) => (e ? ELEMENTS[e]?.pt ?? e : null);
export const elementColor = (e: string | null) => (e ? ELEMENTS[e]?.color ?? FALLBACK_COLOR : FALLBACK_COLOR);
export const rolePt = (r: string | null) => (r ? ROLES[r] ?? r : null);
export const stagePt = (s: string | null) => (s ? STAGES[s] ?? s : null);

const isFilled = (v: unknown) => v !== undefined && v !== null && !(Array.isArray(v) && v.length === 0);
const filledEntries = (o: object) => Object.fromEntries(Object.entries(o).filter(([, v]) => isFilled(v)));

const emptyCreature = (slug: string, nameEn: string): Creature => ({
  slug, nameEn, number: null, element: null, role: null, stage: null, region: null,
  mobility: null, trait: null, skills: [], habitats: [], forms: [], wikiUrl: null,
});

/** Junta registro da wiki com o manual: o manual vence campo a campo; formas são unidas por chave. */
export function mergeCreature(wiki: Creature | undefined, manual: Partial<Creature> | undefined): Creature {
  const base = wiki ?? emptyCreature(manual?.slug ?? '', manual?.nameEn ?? '');
  if (!manual) return base;
  const forms = [...base.forms];
  for (const f of manual.forms ?? []) {
    const i = forms.findIndex((x) => x.key === f.key);
    if (i >= 0) forms[i] = { ...forms[i], ...filledEntries(f) };
    else forms.push(f);
  }
  return { ...base, ...filledEntries(manual), forms };
}

export function mergeAll(wiki: Creature[], manual: Record<string, Partial<Creature>>): Creature[] {
  const bySlug = new Map(wiki.map((c) => [c.slug, c]));
  const slugs = new Set([...bySlug.keys(), ...Object.keys(manual)]);
  return [...slugs]
    .map((s) => mergeCreature(bySlug.get(s), manual[s] ? { slug: s, ...manual[s] } : undefined))
    .filter((c) => c.slug && c.nameEn)
    .sort((a, b) => (a.number ?? 999) - (b.number ?? 999) || a.nameEn.localeCompare(b.nameEn));
}

/** Quais partes da ficha ainda faltam (para pedir prints à comunidade). */
export function missingFields(c: Creature): string[] {
  const checks: [boolean, string][] = [
    [c.number == null, 'número'],
    [!c.element, 'elemento'],
    [!c.role, 'função'],
    [!c.stage, 'estágio'],
    [!c.stats, 'atributos'],
    [!c.skills.length, 'habilidades'],
    [!c.forms.some((f) => f.img), 'arte'],
  ];
  return checks.filter(([missing]) => missing).map(([, label]) => label);
}

const FICHA_FIELDS = 7;
export const completeness = (c: Creature) => 1 - missingFields(c).length / FICHA_FIELDS;

export const displayName = (c: Creature) => c.namePt || c.nameEn;

/** Minúsculas sem acento, para a busca achar "Água" digitando "agua". */
export const foldText = (s: string): string => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
export const serial = (n: number | null) => (n == null ? '???' : String(n).padStart(3, '0'));
