# Prismana BR (repositório prismana-br; pasta local aniimo-meta)

Site de fã brasileiro de Aniimo em Astro (estático), publicado no Cloudflare Pages (`prismana-br.pages.dev`), em português (raiz) e inglês (`/en/`). Responda ao usuário em português do Brasil.

## Regras que não se negociam

- **Nunca colete do aniidex.com nem do aniimotools.dev** (termos proíbem). Fontes permitidas e motivos: `docs/fontes.md`.
- Nada de inventar dado de jogo. Tier list e builds só com fonte nomeada e data.
- **Nomes de Aniimo em inglês** (preferência do dono do site). Rótulos de interface em PT-BR iguais aos do jogo: elementos Fogo, Água, Grama, Rocha, Gelo, Elétrico, Vento, Trevas, Luz (chave `holy`; o dono pediu "Luz", não "Sagrado"); funções DPS, Quebra, Suporte, Cura, Regen; atributos PV, ATQ, QUEBRA, DEF F., DEF M., REGEN.
- Textos do site são nossos, em PT-BR, sem copiar frases das fontes.
- O rodapé mantém o aviso `©Pawprint Interactive Entertainment Pte. Ltd.,fan-made, not official`.
- **Não apague `public/google0d5279f84f409e9c.html`**: é a verificação do site no Google Search Console (sem ele, o site perde a verificação).
- Horários sempre em Brasília. Servidores: Américas UTC-4, Europa UTC+0, Ásia-Pacífico UTC+8 (`src/lib/servers.ts`). Horário não anunciado vai em `timeNote`; horário diferente por servidor vai em `servers: {na|eu|asia: {start, end}}` no evento.

## Dados

- **Anidex:** `npm run collect:official` lê a Wiki oficial (wiki.aniimo.com) em inglês e português e gera `src/data/creatures.json` + artes em `public/img/aniimo/` e ícones em `public/img/skills/`. Cache de páginas em `tools/cache/official/` (6 dias; `--fresh` ignora). Se a coleta vier incompleta, o JSON antigo é mantido e o comando sai com erro.
- Correções vistas no jogo (ex.: Sparkling) vão em `src/data/creatures.manual.json`, chave = slug; vencem o oficial campo a campo.
- **Tier list:** `src/data/tierlist.json` guarda a posição de cada fonte na escala dela; `src/lib/tierlist.ts` calcula o consenso. Ao atualizar uma fonte, mude os nomes nos tiers, o `updated` dela e o `updated` geral. Fonte nova precisa de `scale` com nota para cada rótulo.
- **Builds:** `src/data/builds.json` (times e dicas em PT-BR, com fonte). `novo: true` = time com Aniimo das atualizações recentes (aparece numa seção própria no topo).
- **Itens:** `src/data/items.json`: `catalog` com todos os itens transportados (grupo `dano|quebra|energia|cura|defesa`, efeito, `obtain` quando se sabe, `season` se for novo), item indicado para cada Aniimo Nova (build do jogo) e alternativas da comunidade. Alimenta `/itens/` (EN `/en/items/`), com quem usa cada item, e a ficha da Anidex. Item novo precisa de `group` e dos `...En` (teste em `tests/items.test.mjs`); ícone em `public/img/items/`.
- **Prismana:** `src/data/prismana.json`: como obter a forma Prismana de cada Aniimo (janela na ficha). Teste em `tests/prismana.test.mjs` exige registro para toda Prismana da Anidex: Aniimo novo com Prismana precisa de entrada aqui. Exclusivas de temporada levam `seasonal: true`.
- **Prismanas limitadas:** `src/data/prismana-limited.json` alimenta `/prismanas-limitadas/` (EN `/en/limited-prismana/`) e o destaque da home: fases do evento rotativo, as da temporada (passe e conquista) e o ovo de presente. Artes das formas que a Wiki ainda não publicou ficam em `public/img/limited/` (recortes da prévia oficial no aniimo.com); quando a Anidex tiver a forma Prismana, a página usa a arte dela sozinha. Temporada nova = trocar as fases, `season`, `gift` e as artes.
- **Eventos:** `src/data/events.json`, a partir de `npm run collect:steam` (anúncios oficiais na Steam).
- **Guias:** use a skill `guia-aniimo` (`.claude/skills/guia-aniimo/SKILL.md`). Legendas do YouTube com `python -m yt_dlp` (instalado).

## Versão em inglês

- Cada página é uma view em `src/views/` que descobre o idioma pelo endereço (`langOf` de `src/i18n/index.ts`); `src/pages/` (PT) e `src/pages/en/` (EN) só a chamam. Links internos com `href(lang, 'caminho-em-pt/')`, que troca `eventos`→`events`, `guias`→`guides`, `prismanas-limitadas`→`limited-prismana` e `itens`→`items`.
- Textos de dados em inglês ficam ao lado do original com o sufixo `En` (`whyEn`, `textEn`, `nameEn`, `summaryEn`, `detailsEn`, `noteEn`, `effectEn`, `methodEn`...); `tr(obj, 'campo', lang)` escolhe. Sem `...En`, o inglês mostra o texto em PT: **ao acrescentar ou mudar texto em builds, itens, eventos ou tier list, escreva também o `...En`.**
- Guias em inglês: `src/content/guides-en/<mesmo-nome>.md` (mesmo slug do PT). Guia novo ou atualizado sai nos dois idiomas.
- Rótulos EN: Fire, Water, Grass, Rock, Ice, Electric, Wind, Dark, Light; DPS, Breaker, Support, Healer, Regen; HP, ATK, BREAK, P.DEF, M.DEF, REGEN. Horários continuam em Brasília, escritos "Brasília time (UTC-3)".

## Atualização diária

1. `npm run collect:steam`, leia `tools/cache/steam-news.json` e atualize `src/data/events.json` (com os campos `...En`).
2. `npm run collect:news` (site oficial, aniimo.com) e leia `latestPatch` em `tools/cache/official-news.json`. Se o `id` mudou em relação ao `patch` de `src/data/events.json`, reescreva o `patch` inteiro (título, datas, links PT/EN e 6 a 8 pontos resumidos com nossas palavras, com `pointsEn`). A home mostra sempre esse último patch. A nota dos devs na home leva `officialUrl`/`officialUrlEn` quando o artigo existe no aniimo.com; sem isso, o link vai para a central de notícias oficial.
3. `npm run collect:official` (se falhar, registre e siga com o JSON antigo).
4. Procure tier lists e guias de times novos (WebSearch, sem os sites proibidos; fontes atuais em `tierlist.json` e `builds.json`) e atualize se uma fonte mudou ou surgiu uma melhor.
5. Se houver novidade relevante, rode a skill `guia-aniimo` para escrever ou atualizar um guia.
6. `powershell -ExecutionPolicy Bypass -File tools\publish.ps1`.

## Estrutura

- `src/lib/`: lógica pura (testada em `tests/`). `src/lib/data.ts` é o único ponto que lê os JSON.
- `src/components/`: Hero (carta Prismana 3D, `src/scripts/prismana-scene.ts`), CreatureCard (carta com arte oficial, inclinação 3D e holográfico na forma Prismana), TypeBadge (ícones oficiais de elemento/função), ServerClock, EventTimeline.
- `src/views/`: início, anidex, ficha, eventos, evento, tier-list, builds, itens, guias, guia (servidas por `src/pages/` e `src/pages/en/`).
- Base do site: `/` no Cloudflare Pages (`prismana-br.pages.dev`, o site de verdade) e `/prismana-br/` no build padrão, que o GitHub Actions transforma em páginas que redirecionam o endereço antigo para o Cloudflare (`tools/build-redirects.mjs`). O base é escolhido pelas variáveis `SITE_URL` e `SITE_BASE` no build (`astro.config.mjs`). Links internos sempre com `url()` de `src/config.ts`; nos guias em Markdown, escreva `/anidex/x/` sem o base (o plugin `src/lib/base-links.ts` acrescenta).
