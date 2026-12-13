// Itens transportados (Held Items): catálogo agrupado por função e quem usa cada item.
// Lógica pura, sem ler arquivo: src/lib/data.ts passa o conteúdo de src/data/items.json.

/** Grupos da página /itens/, na ordem em que aparecem. */
export const ITEM_GROUPS = ['dano', 'quebra', 'energia', 'cura', 'defesa'] as const;
export type ItemGroup = (typeof ITEM_GROUPS)[number];

export interface CatalogItem {
  name: string; namePt: string; group: ItemGroup;
  base: string; baseEn?: string; season?: number;
  /** Bônus do efeito base em cada raridade (ex.: "+5%"), quando conhecido. */
  rarity?: { rare: string; epic: string; legendary: string };
  effect: string; effectEn?: string; obtain?: string; obtainEn?: string; img?: string;
}
interface Pick { items: string[]; source: string }
export interface ItemsCatalogFile {
  catalog: Record<string, CatalogItem>;
  nova: Record<string, Pick>;
  alternatives: Record<string, Pick[]>;
}

/** Um Aniimo que usa o item: `byGame` quando é a build recomendada pelo jogo. */
export interface ItemUser { slug: string; byGame: boolean }

/**
 * Para cada item, os Aniimo que o usam: primeiro os da build do jogo, depois os da comunidade,
 * sem repetir (se o jogo indica, a indicação da comunidade não conta de novo). Ordem alfabética dentro de cada parte.
 */
export function itemUsers(file: ItemsCatalogFile): Map<string, ItemUser[]> {
  const game = new Map<string, Set<string>>();
  const community = new Map<string, Set<string>>();
  const add = (m: Map<string, Set<string>>, key: string, slug: string) => {
    if (!m.has(key)) m.set(key, new Set());
    m.get(key)!.add(slug);
  };
  for (const [slug, p] of Object.entries(file.nova)) p.items.forEach((k) => add(game, k, slug));
  for (const [slug, list] of Object.entries(file.alternatives)) list.forEach((p) => p.items.forEach((k) => add(community, k, slug)));
  const out = new Map<string, ItemUser[]>();
  for (const key of Object.keys(file.catalog)) {
    const g = [...(game.get(key) ?? [])].sort();
    const c = [...(community.get(key) ?? [])].filter((s) => !game.get(key)?.has(s)).sort();
    out.set(key, [...g.map((slug) => ({ slug, byGame: true })), ...c.map((slug) => ({ slug, byGame: false }))]);
  }
  return out;
}

/** Itens agrupados por função, na ordem de ITEM_GROUPS. Dentro do grupo: os mais usados primeiro, novos da temporada no fim. */
export function groupItems(file: ItemsCatalogFile): { group: ItemGroup; keys: string[] }[] {
  const users = itemUsers(file);
  const rank = (k: string) => users.get(k)?.length ?? 0;
  return ITEM_GROUPS.map((group) => ({
    group,
    keys: Object.keys(file.catalog)
      .filter((k) => file.catalog[k].group === group)
      .sort((a, b) => (file.catalog[a].season ?? 0) - (file.catalog[b].season ?? 0) || rank(b) - rank(a) || a.localeCompare(b)),
  })).filter((g) => g.keys.length > 0);
}
