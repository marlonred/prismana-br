# Prismana BR (repositório prismana-br; pasta local aniimo-meta)

Site de fã brasileiro de Aniimo em Astro (estático), publicado no GitHub Pages. Responda ao usuário em português do Brasil.

## Regras que não se negociam

- **Nunca colete do aniidex.com nem do aniimotools.dev** (termos proíbem). Fontes permitidas e motivos: `docs/fontes.md`.
- Nada de inventar dado de jogo. Campo desconhecido fica `null` e a página mostra "a conferir". Tier list e builds só com fonte nomeada e data.
- Textos do site são nossos, em PT-BR. Nomes oficiais em inglês ficam em inglês até serem conferidos no jogo em português.
- O rodapé mantém o aviso `©Pawprint Interactive Entertainment Pte. Ltd.,fan-made, not official`.
- Horários: servidor Americas (UTC-4), sempre mostrados em Brasília. Horário não anunciado vai em `timeNote`, sem inventar hora.

## Quando o usuário mandar prints do jogo

1. Identifique a criatura (nome em inglês = slug em `src/data/wiki-creatures.json`).
2. Registre só o que está visível no print em `src/data/creatures.manual.json` (chave = slug): `namePt`, `number`, `element` (em inglês: Fire, Water, Grass, Earth, Ice, Electric, Wind, Dark, Holy), `role`, `stage`, `stats` `{hp, atk, pdef, regen, mdef, brk}`, `sparkling`, `verifiedAt` (AAAA-MM-DD).
3. Arte: recorte a criatura do print, salve em `public/img/aniimo/<slug>/<forma>.webp` e registre em `forms` (`{key, label, img}`).
4. Rode `npm test` e `npm run build`.

## Atualização diária

1. `npm run collect:steam` e leia `tools/cache/steam-news.json`. Atualize `src/data/events.json` (eventos, `season`, `news`) com resumos em PT-BR e links das fontes.
2. `npm run collect:wiki` (se falhar, mantenha o JSON anterior).
3. Canais do YouTube (quando definidos em `docs/fontes.md`): leia vídeos novos e atualize tier list/builds com fonte e data.
4. `powershell -ExecutionPolicy Bypass -File tools\publish.ps1`.

## Estrutura

- `src/lib/`: lógica pura (testada em `tests/`). `src/lib/data.ts` é o único ponto que lê os JSON.
- `src/components/`: Hero (ilha 3D, `src/scripts/island.ts`), CreatureCard (carta com inclinação 3D e holográfico Sparkling), EventTimeline, PixelIcon.
- `src/pages/`: início, anidex, eventos, tier-list, builds, guias.
- Base do site: `/prismana-br/` (`astro.config.mjs`). Links internos sempre com `url()` de `src/config.ts`.
