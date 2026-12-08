// @ts-check
import { defineConfig } from 'astro/config';

// O endereço final depende do nome do repositório no GitHub Pages.
// Troque SITE_BASE quando o nome definitivo do site for escolhido.
const SITE_BASE = process.env.SITE_BASE ?? '/aniimo-meta';

export default defineConfig({
  site: 'https://marlonred.github.io',
  base: SITE_BASE,
  trailingSlash: 'always',
  build: { format: 'directory' },
});
