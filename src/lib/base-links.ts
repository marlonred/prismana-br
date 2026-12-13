// Links internos dos guias em Markdown são escritos sem o base do site ("/anidex/leafy/").
// Este plugin do Sätteri (processador de Markdown do Astro 7) acrescenta o base da hospedagem
// atual (também nas imagens), para o mesmo texto servir no GitHub Pages (/prismana-br/) e no Cloudflare Pages (/).

/** "/anidex/x/" + base "/prismana-br" -> "/prismana-br/anidex/x/". Só mexe em caminhos que começam com uma barra. */
export function withBase(link: string, base: string): string {
  const prefix = base.replace(/\/+$/, '');
  if (!prefix || !link.startsWith('/') || link.startsWith('//')) return link;
  if (link === prefix || link.startsWith(`${prefix}/`)) return link;
  return `${prefix}${link}`;
}

interface UrlNode { url: string }
interface FieldSetter { setField(node: UrlNode, key: 'url', value: string): void }
type UrlVisitor = (node: UrlNode, ctx: FieldSetter) => void;

export interface BaseLinksPlugin { name: string; link: UrlVisitor; definition: UrlVisitor; image: UrlVisitor }

/** Plugin para `satteri({ mdastPlugins: [baseLinksPlugin(base)] })` no astro.config. */
export function baseLinksPlugin(base: string): BaseLinksPlugin {
  const visit: UrlVisitor = (node, ctx) => {
    const next = withBase(node.url, base);
    if (next !== node.url) ctx.setField(node, 'url', next);
  };
  return { name: 'prismana-base-links', link: visit, definition: visit, image: visit };
}
