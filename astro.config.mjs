// @ts-check
import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import { baseLinksPlugin } from './src/lib/base-links.ts';

// Endereço e caminho base de cada hospedagem (variáveis de ambiente no build):
// - GitHub Pages (padrão): https://marlonred.github.io/prismana-br/
// - Cloudflare Pages: SITE_URL=https://prismana-br.pages.dev SITE_BASE=/
const SITE_URL = process.env.SITE_URL ?? 'https://marlonred.github.io';
const SITE_BASE = process.env.SITE_BASE ?? '/prismana-br';

export default defineConfig({
  site: SITE_URL,
  base: SITE_BASE,
  trailingSlash: 'always',
  build: { format: 'directory' },
  // Links internos dos guias são escritos sem o base ("/anidex/leafy/"); o plugin acrescenta o base certo.
  markdown: { processor: satteri({ mdastPlugins: [baseLinksPlugin(SITE_BASE)] }) },
});
