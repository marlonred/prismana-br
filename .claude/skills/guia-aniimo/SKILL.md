---
name: guia-aniimo
description: Pesquisa vídeos do YouTube e guias da web sobre Aniimo, escreve um guia em português do Brasil para o site Prismana BR e publica. Use quando pedirem um guia novo, a atualização de um guia, dicas sobre um tema do jogo, ou na atualização diária do site.
---

# Guia de Aniimo para o Prismana BR

O guia vira uma página em `src/content/guias/<slug>.md` e aparece em `/guias/`. Escreva para o jogador brasileiro: direto, prático, em português do Brasil, com as fontes no fim.

## Regras (valem sempre)

- **Nunca use aniidex.com nem aniimotools.dev** como fonte, nem para conferir (os termos proíbem). As fontes permitidas estão em `docs/fontes.md`.
- **Escreva com as suas palavras.** Nada de copiar frases de vídeo ou de site; no máximo um nome de habilidade ou item entre aspas.
- **Todo fato precisa de fonte**, e número (dano, porcentagem, data, recompensa) precisa de duas fontes que concordem ou de uma oficial (anúncio na Steam, aniimo.com, wiki.aniimo.com). Se só uma fonte não oficial disser, escreva "segundo <canal/site>".
- **Nomes de Aniimo em inglês** (preferência do dono do site), com link para a ficha: `[Thornblade](/anidex/thornblade/)` (sem `/prismana-br`: o build acrescenta o base certo). Elementos e funções com os rótulos do jogo em PT: Fogo, Água, Grama, Rocha, Gelo, Elétrico, Vento, Trevas, Luz; DPS, Quebra, Suporte, Cura, Regen. Atributos: PV, ATQ, QUEBRA, DEF F., DEF M., REGEN.
- **Horários sempre em Brasília**, dizendo o servidor (Américas UTC-4, Europa UTC+0, Ásia-Pacífico UTC+8).
- Não invente: se não achou, o guia diz o que ainda não se sabe.

## 1. Escolher o tema

Na ordem de prioridade:
1. O tema que a pessoa pediu.
2. Novidade oficial recente sem guia ainda: leia `src/data/events.json` e `tools/cache/steam-news.json` (rode `npm run collect:steam` se estiver velho).
3. Assunto em alta nos vídeos da semana (passo 2) que ainda não tem guia em `src/content/guias/`.

Se já existe guia do tema, atualize o arquivo (mude `updated` e acrescente as fontes novas) em vez de criar outro.

## 2. Pesquisar

- **YouTube:** `WebSearch` com `allowed_domains: ["youtube.com"]`, modo `standard`, em inglês e em português (ex.: `Aniimo <tema> guide`, `Aniimo <tema> guia`). Prefira vídeos dos últimos 30 dias. Canais acompanhados (se houver) estão em `docs/fontes.md`.
- Para cada vídeo útil (de 2 a 5), pegue título, canal, data, descrição e capítulos, e a legenda automática sem baixar o vídeo:
  `python -m yt_dlp --skip-download --write-auto-subs --write-info-json --sub-langs "en.*,pt.*" --sub-format vtt -o "tools/cache/yt/%(id)s" <url>`
  Leia o `.info.json` (title, channel, upload_date, description, chapters) e o `.vtt`. Se o yt-dlp falhar, use o agente `web-fetch` na página do vídeo e diga no relatório que a legenda não foi lida.
- **Web:** `WebSearch` modo `standard` com `blocked_domains: ["aniidex.com", "aniimotools.dev"]`. Guias de GameWith, Crit Pick, Aniimo List, TheGamer, GAMES.GG e MetaBot servem de apoio; leia as páginas com o agente `web-fetch`.
- **Dados do jogo:** confira nomes, elementos, funções, habilidades e atributos em `src/data/creatures.json` (vem da wiki oficial). Se um vídeo contradiz a wiki oficial, vale a wiki.

## 3. Escrever

Arquivo `src/content/guias/<slug>.md` (slug curto, em português, sem acento):

```markdown
---
title: Título que diz o que a pessoa vai conseguir
description: Uma frase com o resultado prático do guia.
updated: AAAA-MM-DD
sources:
  - name: "<Canal> no YouTube: <título do vídeo> (DD/MM)"
    url: https://www.youtube.com/watch?v=...
  - name: "<Site>: <título>"
    url: https://...
---

Abertura: para quem é e o que muda no jogo dele (2 a 3 frases).

## Seções com títulos que são ações ou respostas
- Listas curtas; passos numerados só quando a ordem importa.
- Times e builds com nome, função e o motivo.
```

Depois de escrever em PT, crie ou atualize a versão em inglês em `src/content/guides-en/<mesmo-slug>.md` (mesmo frontmatter traduzido; links para `/en/...`; rótulos EN: Fire, Water, Grass, Rock, Ice, Electric, Wind, Dark, Light; DPS, Breaker, Support, Healer, Regen; HP, ATK, BREAK, P.DEF, M.DEF, REGEN).

Tamanho: de 300 a 900 palavras. Sem emoji e sem "neste guia você vai aprender". Termine com o próximo passo (link para a tier list, as builds ou a ficha na Anidex).

## 4. Conferir e publicar

1. `npm test` e `npm run build`: os dois precisam passar (o build valida o frontmatter).
2. Releia procurando frase copiada, número sem fonte e nome de Aniimo que não existe em `src/data/creatures.json`.
3. Publique: `powershell -ExecutionPolicy Bypass -File tools\publish.ps1 -Message "guia: <título>"`. O site (prismana-br.pages.dev) atualiza em 1 a 2 minutos.

## Relatório

Em poucas linhas: título e link do guia (`https://prismana-br.pages.dev/guias/<slug>/`), quantos vídeos e sites usou, se as legendas foram lidas e o que ficou sem confirmação.
