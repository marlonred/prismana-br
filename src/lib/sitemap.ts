// Mapa do site (sitemap.xml) e robots.txt, montados no fim do build a partir das páginas geradas.
// Os pares PT/EN já são declarados no <head> de cada página (hreflang), então o mapa só lista endereços.

const escapeXml = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

const isNotFound = (path: string): boolean => /^\/?404(\/|\.html)?$/.test(path);

/** Caminhos do build ("anidex/x/", "" = início) -> endereços completos, sem a 404, sem repetição e em ordem. */
export function pageUrls(site: string, base: string, pathnames: readonly string[]): string[] {
  const root = `${site.replace(/\/+$/, '')}${base.replace(/\/+$/, '')}`;
  const urls = pathnames
    .filter((p) => !isNotFound(p))
    .map((p) => `${root}/${p.replace(/^\/+/, '')}`);
  return [...new Set(urls)].sort();
}

export function sitemapXml(urls: readonly string[]): string {
  const items = urls.map((u) => `<url><loc>${escapeXml(u)}</loc></url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</urlset>\n`;
}

export function robotsTxt(sitemapUrl: string): string {
  return `User-agent: *\nAllow: /\n\nSitemap: ${sitemapUrl}\n`;
}
