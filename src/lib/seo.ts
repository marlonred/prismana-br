// Textos e dados estruturados (JSON-LD) do <head> para os buscadores. Lógica pura, testada em tests/seo.test.mjs.
import type { Lang } from '../i18n/index.ts';

export interface CreatureSeoInput {
  name: string;
  /** Nome na versão em português do jogo (pode faltar ou ser igual ao inglês). */
  namePt: string | null;
  /** Rótulos já traduzidos para o idioma da página. */
  elements: readonly string[];
  roles: readonly string[];
  prismana: boolean;
}

export interface PageSeo { title: string; description: string }

const HTML_LANG: Record<Lang, string> = { pt: 'pt-BR', en: 'en' };

/** Título e descrição da ficha: quem procura pelo nome em PT também acha a página. */
export function creatureSeo(c: CreatureSeoInput, lang: Lang): PageSeo {
  const els = c.elements.join('/');
  const roles = c.roles.join(', ');
  if (lang === 'en') {
    return {
      title: `${c.name} in Aniimo: stats and skills`,
      description: `${c.name} in Aniimo: ${els} · ${roles}. Stats, skills, evolution${c.prismana ? ', Prismana form' : ''} and where to find it.`,
    };
  }
  const ptName = c.namePt && c.namePt !== c.name ? c.namePt : null;
  return {
    title: `${c.name}${ptName ? ` (${ptName})` : ''} em Aniimo: atributos e habilidades`,
    description: `${c.name}${ptName ? ` (${ptName} no jogo em português)` : ''} em Aniimo: ${els} · ${roles}. Atributos, habilidades, evolução${c.prismana ? ', forma Prismana' : ''} e onde encontrar.`,
  };
}

interface WebsiteInput { name: string; url: string; description: string; lang: Lang }

export function websiteJsonLd(w: WebsiteInput): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: w.name,
    url: w.url,
    description: w.description,
    inLanguage: HTML_LANG[w.lang],
  };
}

interface ArticleInput {
  headline: string;
  description: string;
  url: string;
  dateModified: Date;
  lang: Lang;
  siteName: string;
  siteUrl: string;
  image?: string;
}

export function articleJsonLd(a: ArticleInput): Record<string, unknown> {
  const org = { '@type': 'Organization', name: a.siteName, url: a.siteUrl };
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: a.headline,
    description: a.description,
    mainEntityOfPage: a.url,
    dateModified: a.dateModified.toISOString().slice(0, 10),
    inLanguage: HTML_LANG[a.lang],
    author: org,
    publisher: org,
    ...(a.image ? { image: a.image } : {}),
  };
}

/** JSON para dentro de <script type="application/ld+json">: "<" vira <, então nenhum texto fecha a tag. */
export const jsonLdText = (data: unknown): string => JSON.stringify(data).replace(/</g, '\\u003c');
