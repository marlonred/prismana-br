// Notícias do site oficial (aniimo.com): lógica pura, sem rede. Usada por tools/collect-news.mjs.

/** IDs numéricos de notícia no sitemap, do mais novo (maior) para o mais velho. */
export function sitemapIds(xml, limit = Infinity) {
  const ids = [...String(xml).matchAll(/<loc>[^<]*\/newslist\/detail\/(\d+)<\/loc>/g)].map((m) => m[1]);
  return [...new Set(ids)].sort((a, b) => Number(b) - Number(a)).slice(0, limit);
}

const ENTITIES = { '&nbsp;': ' ', '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" };

/** HTML do artigo -> texto puro, um parágrafo por linha. */
export function htmlToText(html) {
  return String(html || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|li|h\d|div|tr)>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&(nbsp|amp|lt|gt|quot|#39);/g, (e) => ENTITIES[e])
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .join('\n');
}

const PATCH = /aviso de atualiza|update notice|patch notes|notas de atualiza/i;
const NOT_PATCH = /problemas conhecidos|known issues/i;

/** Título de aviso de atualização (as notas do patch), sem contar a lista de problemas conhecidos. */
export const isPatchNotice = (title) => PATCH.test(title) && !NOT_PATCH.test(title);

/** O aviso de atualização publicado mais recentemente; null se não houver. */
export function latestPatch(items) {
  const patches = items.filter((n) => isPatchNotice(n.title));
  patches.sort((a, b) => String(b.publishTime).localeCompare(String(a.publishTime)));
  return patches[0] ?? null;
}

/** A mesma notícia no outro idioma: o site oficial publica as duas no mesmo segundo. */
export const pairByTime = (item, others) => others.find((o) => o.publishTime === item.publishTime) ?? null;
