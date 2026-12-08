// @ts-check
import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import { writeFile } from 'node:fs/promises';
import { baseLinksPlugin } from './src/lib/base-links.ts';
import { pageUrls, sitemapXml, robotsTxt } from './src/lib/sitemap.ts';

// Endereço e caminho base de cada hospedagem (variáveis de ambiente no build):
// - GitHub Pages (padrão): https://marlonred.github.io/prismana-br/
// - Cloudflare Pages: SITE_URL=https://prismana-br.pages.dev SITE_BASE=/
const SITE_URL = process.env.SITE_URL ?? 'https://marlonred.github.io';
const SITE_BASE = process.env.SITE_BASE ?? '/prismana-br';

/** Grava sitemap.xml e robots.txt na raiz do build, com as páginas que o Astro acabou de gerar. */
const sitemap = {
  name: 'prismana-sitemap',
  hooks: {
    /** @param {{ dir: URL, pages: { pathname: string }[], logger: { info(msg: string): void } }} ctx */
    'astro:build:done': async ({ dir, pages, logger }) => {
      const urls = pageUrls(SITE_URL, SITE_BASE, pages.map((p) => p.pathname));
      const mapUrl = `${SITE_URL.replace(/\/+$/, '')}${SITE_BASE.replace(/\/+$/, '')}/sitemap.xml`;
      await writeFile(new URL('sitemap.xml', dir), sitemapXml(urls));
      await writeFile(new URL('robots.txt', dir), robotsTxt(mapUrl));
      logger.info(`sitemap.xml com ${urls.length} páginas`);
    },
  },
};

export default defineConfig({
  site: SITE_URL,
  base: SITE_BASE,
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [sitemap],
  // Links internos dos guias são escritos sem o base ("/anidex/leafy/"); o plugin acrescenta o base certo.
  markdown: { processor: satteri({ mdastPlugins: [baseLinksPlugin(SITE_BASE)] }) },
});
