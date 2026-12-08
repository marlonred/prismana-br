// Rotas dinâmicas usadas pelas páginas em PT (src/pages/) e em inglês (src/pages/en/).
import { getCollection } from 'astro:content';
import { creatures, events } from './data';

export const creaturePaths = () =>
  creatures.map((c, i) => ({ params: { slug: c.slug }, props: { c, prev: creatures[i - 1] ?? null, next: creatures[i + 1] ?? null } }));

export const eventPaths = () => events.map((e) => ({ params: { slug: e.slug }, props: { e } }));

/** Guias de uma coleção: 'guias' (PT) ou 'guides' (EN). */
export async function guidePaths(collection: 'guias' | 'guides') {
  return (await getCollection(collection)).map((g) => ({ params: { slug: g.id }, props: { g } }));
}
