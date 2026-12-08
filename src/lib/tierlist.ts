// Tier list de consenso: cada fonte tem sua escala (SS/S+/S..., T0/T0.5..., S/A/B...). Cada rótulo
// vira uma nota de 0 a 100 definida em tierlist.json; a nota final é a média das fontes que citam o
// Aniimo. Funções puras, testadas em tests/logic.test.mjs.

export type ConsensusTier = 'S' | 'A' | 'B' | 'C';

export interface TierSource {
  id: string;
  name: string;
  url: string;
  updated: string;
  patch?: string;
  method: string;
  scale: Record<string, number>;
  tiers: Record<string, string[]>;
}

export interface Vote { sourceId: string; label: string; score: number }

export interface TierEntry {
  key: string;
  name: string;
  prismana: boolean;
  score: number;
  tier: ConsensusTier;
  votes: Vote[];
  /** Fontes discordam muito (diferença ≥ DIVERGENCE pontos entre a maior e a menor nota). */
  divergent: boolean;
}

export const TIER_CUTS: [ConsensusTier, number][] = [['S', 82], ['A', 66], ['B', 50], ['C', 0]];
const DIVERGENCE = 40;
const PRIOR_SCORE = 55;
const PRIOR_WEIGHT = 0.5;
/** Fonte mais velha que isso (em dias) ganha o aviso "pode estar desatualizada". */
export const STALE_DAYS = 45;

export const tierOf = (score: number): ConsensusTier => TIER_CUTS.find(([, min]) => score >= min)![0];

/** "Glacy@prismana" -> { name: 'Glacy', prismana: true, key: 'glacy@prismana' } */
export function parseName(raw: string): { name: string; prismana: boolean; key: string } {
  const [name, form] = raw.split('@');
  const prismana = form === 'prismana';
  return { name, prismana, key: name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + (prismana ? '@prismana' : '') };
}

export function consensus(sources: TierSource[]): TierEntry[] {
  const byKey = new Map<string, { name: string; prismana: boolean; votes: Vote[] }>();
  for (const s of sources) {
    for (const [label, names] of Object.entries(s.tiers)) {
      const score = s.scale[label];
      if (score === undefined) throw new Error(`Rótulo "${label}" sem nota na escala de ${s.id}`);
      for (const raw of names) {
        const { name, prismana, key } = parseName(raw);
        const e = byKey.get(key) ?? { name, prismana, votes: [] };
        e.votes.push({ sourceId: s.id, label, score });
        byKey.set(key, e);
      }
    }
  }
  return [...byKey.entries()]
    .map(([key, e]) => {
      const scores = e.votes.map((v) => v.score);
      // Média puxada levemente para o meio: quem só aparece em uma fonte não vai direto ao topo.
      const score = Math.round((scores.reduce((a, b) => a + b, 0) + PRIOR_SCORE * PRIOR_WEIGHT) / (scores.length + PRIOR_WEIGHT));
      return { key, ...e, score, tier: tierOf(score), divergent: Math.max(...scores) - Math.min(...scores) >= DIVERGENCE };
    })
    .sort((a, b) => b.score - a.score || b.votes.length - a.votes.length || a.name.localeCompare(b.name));
}

export const isStale = (updated: string, now: Date): boolean =>
  (now.getTime() - Date.parse(`${updated}T12:00:00Z`)) / 86_400_000 > STALE_DAYS;
