# Prismana BR (repositório prismana-br; pasta local aniimo-meta)

Site de fã brasileiro de Aniimo em Astro (estático), publicado no GitHub Pages. Responda ao usuário em português do Brasil.

## Regras que não se negociam

- **Nunca colete do aniidex.com nem do aniimotools.dev** (termos proíbem). Fontes permitidas e motivos: `docs/fontes.md`.
- Nada de inventar dado de jogo. Tier list e builds só com fonte nomeada e data.
- **Nomes de Aniimo em inglês** (preferência do dono do site). Rótulos de interface em PT-BR iguais aos do jogo: elementos Fogo, Água, Grama, Rocha, Gelo, Elétrico, Vento, Trevas, Sagrado; funções DPS, Quebra, Suporte, Cura, Regen; atributos PV, ATQ, QUEBRA, DEF F., DEF M., REGEN.
- Textos do site são nossos, em PT-BR, sem copiar frases das fontes.
- O rodapé mantém o aviso `©Pawprint Interactive Entertainment Pte. Ltd.,fan-made, not official`.
- Horários sempre em Brasília. Servidores: Américas UTC-4, Europa UTC+0, Ásia-Pacífico UTC+8 (`src/lib/servers.ts`). Horário não anunciado vai em `timeNote`; horário diferente por servidor vai em `servers: {na|eu|asia: {start, end}}` no evento.

## Dados

- **Anidex:** `npm run collect:official` lê a Wiki oficial (wiki.aniimo.com) em inglês e português e gera `src/data/creatures.json` + artes em `public/img/aniimo/` e ícones em `public/img/skills/`. Cache de páginas em `tools/cache/official/` (6 dias; `--fresh` ignora). Se a coleta vier incompleta, o JSON antigo é mantido e o comando sai com erro.
- Correções vistas no jogo (ex.: Sparkling) vão em `src/data/creatures.manual.json`, chave = slug; vencem o oficial campo a campo.
- **Tier list:** `src/data/tierlist.json` guarda a posição de cada fonte na escala dela; `src/lib/tierlist.ts` calcula o consenso. Ao atualizar uma fonte, mude os nomes nos tiers, o `updated` dela e o `updated` geral. Fonte nova precisa de `scale` com nota para cada rótulo.
- **Builds:** `src/data/builds.json` (times e dicas em PT-BR, com fonte).
- **Eventos:** `src/data/events.json`, a partir de `npm run collect:steam` (anúncios oficiais na Steam).
- **Guias:** use a skill `guia-aniimo` (`.claude/skills/guia-aniimo/SKILL.md`). Legendas do YouTube com `python -m yt_dlp` (instalado).

## Atualização diária

1. `npm run collect:steam`, leia `tools/cache/steam-news.json` e atualize `src/data/events.json`.
2. `npm run collect:official` (se falhar, registre e siga com o JSON antigo).
3. Procure tier lists e guias de times novos (WebSearch, sem os sites proibidos; fontes atuais em `tierlist.json` e `builds.json`) e atualize se uma fonte mudou ou surgiu uma melhor.
4. Se houver novidade relevante, rode a skill `guia-aniimo` para escrever ou atualizar um guia.
5. `powershell -ExecutionPolicy Bypass -File tools\publish.ps1`.

## Estrutura

- `src/lib/`: lógica pura (testada em `tests/`). `src/lib/data.ts` é o único ponto que lê os JSON.
- `src/components/`: Hero (ilha 3D, `src/scripts/island.ts`), CreatureCard (carta com arte oficial, inclinação 3D e holográfico na forma Prismana), TypeBadge (ícones oficiais de elemento/função), ServerClock, EventTimeline.
- `src/pages/`: início, anidex, eventos, tier-list, builds, guias.
- Base do site: `/prismana-br/` (`astro.config.mjs`). Links internos sempre com `url()` de `src/config.ts`.
