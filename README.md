# Prismana BR

Site de fã brasileiro de **Aniimo**, sem fins comerciais: eventos com horário de Brasília, Anidex, builds, tier list e guias, atualizado todo dia.

O nome não leva "Aniimo" porque as regras oficiais não permitem "Aniimo" no nome do site sem permissão escrita (ver `docs/fontes.md`).

## Rodar

```
npm install
npm run dev        # http://localhost:4321/prismana-br/
npm test           # lógica (Node 23+)
npm run build      # gera dist/
```

## Dados

- `src/data/events.json`: eventos, temporada e notícias, escritos em PT-BR a partir dos anúncios oficiais (`npm run collect:steam` baixa o texto bruto para `tools/cache/`).
- `src/data/wiki-creatures.json`: gerado por `npm run collect:wiki` a partir da Aniimo Wiki (Fandom, CC BY-SA).
- `src/data/creatures.manual.json`: dados conferidos em prints do jogo; têm prioridade sobre a wiki.
- `src/content/guias/*.md`: guias.

Fontes permitidas e proibidas: `docs/fontes.md`. Design: `docs/superpowers/specs/2026-12-08-aniimo-meta-design.md`.

## Publicar

`tools/publish.ps1` roda os testes, gera o site, faz commit e push. O Cloudflare Pages publica o site em `prismana-br.pages.dev`. O GitHub Actions mantém o endereço antigo (`marlonred.github.io/prismana-br/`) servindo só páginas que redirecionam para o mesmo caminho no Cloudflare (`tools/build-redirects.mjs`).

### Cloudflare Pages (`prismana-br.pages.dev`)

O mesmo push também publica no Cloudflare Pages, depois de ligar o projeto uma vez:

1. Em dash.cloudflare.com (conta grátis), abra **Workers & Pages → Create → Pages → Connect to Git** e escolha `marlonred/prismana-br`.
2. Nome do projeto: `prismana-br`. Framework preset: **Astro**. Build command: `npm run build`. Output directory: `dist`.
3. Em **Environment variables (Production)**: `SITE_URL` = `https://prismana-br.pages.dev` e `SITE_BASE` = `/`.
4. **Save and Deploy**. A versão do Node vem de `.node-version`.

O build grava `sitemap.xml` e `robots.txt` na raiz (`src/lib/sitemap.ts`, ligado em `astro.config.mjs`); envie `https://prismana-br.pages.dev/sitemap.xml` no Google Search Console.

Sem as duas variáveis, o build sai com o base do GitHub Pages (`/prismana-br/`). Nos guias em Markdown, escreva links internos sem o base (`/anidex/leafy/`): `src/lib/base-links.ts` acrescenta o certo.

©Pawprint Interactive Entertainment Pte. Ltd.,fan-made, not official
