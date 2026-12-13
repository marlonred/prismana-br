# Fontes de dados e regras de uso

Revisado em 2026-12-08. Vale para o site, para os coletores em `tools/` e para a tarefa diária.

## Regras oficiais (Pawprint)

As [Aniimo Derivative Works Guidelines](https://www.aniimo.com/aniimo-derivative-works-guidelines) permitem sites de fã, bancos de dados e guias, com estas condições:

- Aviso visível: `©Pawprint Interactive Entertainment Pte. Ltd.,fan-made, not official` (está no rodapé).
- **Sem "Aniimo" no nome do site, domínio, app ou perfil** sem permissão escrita. Por isso o site se chama "Prismana BR".
- Pode: prints e gravações do jogo; mostrar ícones e imagens do jogo de forma razoável; registrar o que aparece no jogo (atributos, drops).
- Não pode: datamining, arquivos vazados, oferecer artes para download, scraping não autorizado, treinar IA ou montar dataset, anúncios no site (só anúncio de plataforma de vídeo e doação em live são liberados).
- Contato para permissões: support@aniimo.com (vale só resposta escrita de representante autorizado).

## Fontes liberadas

| Fonte | O que vem dela | Como |
|---|---|---|
| [Wiki oficial de Aniimo](https://wiki.aniimo.com/pt) (Pawprint) | Anidex inteira: artes, formas, Prismana, atributos, habilidades, traços, evolução, habitats, ícones de elemento e função | `npm run collect:official` (robots.txt da wiki libera; pausa de 0,4 s entre pedidos) |
| Anúncios oficiais na Steam (appid 4126040) | eventos, datas, patch notes, respostas dos devs | `npm run collect:steam` (API pública de notícias) |
| aniimo.com | anúncios, notas de patch e calendário oficial | `npm run collect:news`: lê o sitemap (o robots.txt libera tudo) e abre só as 6 notícias mais novas por idioma, com pausa. A home mostra o último aviso de atualização, resumido com nossas palavras e com link para o original |
| Tier lists públicas: GAMES.GG, MetaBot, GameWith, aniimoguide.com | posição de cada Aniimo, com data | lidas e registradas em `src/data/tierlist.json` |
| Guias de times: Crit Pick, Aniimo List, TheGamer | times e dicas, resumidos com nossas palavras | `src/data/builds.json` |
| MetaBot (times "Game-recommended") | os times por elemento que o próprio jogo recomenda | `src/data/builds.json` |
| AniimoVerse (aniimoverse.com) | times dos guias de cada Aniimo, com crédito e link para o guia | `src/data/builds.json`. Os Termos (seção 4) liberam ler poucas páginas e citar dados com crédito e link; proíbem coleta em massa e republicar guia inteiro. Leia guia por guia, à mão, só o necessário |
| Build recomendada do jogo, conferida no Aniimo Guide (aniimoguide.com) | item transportado indicado para cada Aniimo Nova | `src/data/items.json`. Os Termos proíbem copiar o site em massa: registre só o item (fato do jogo), com link para a página do Aniimo. Na dúvida, confira no jogo |
| Iamabunny (YouTube), AllThingsHow, GameWith | alternativas de item da comunidade | `src/data/items.json` |
| lum.gg, Aniimo.guide (aniimo.guide), TheGamer | efeito de cada item transportado (catálogo de `/itens/`), resumido com nossas palavras e conferido entre as fontes | `src/data/items.json` (`catalog`). Valores por raridade só entram conferidos no jogo (as fontes divergem) |
| AllThingsHow (Alfas e chance por título), Daily Aniimo (Alfa Jabster), MetaForge (Pacote de Itens do Destino), Game Rant (como liberar e melhorar itens) | "Como obter" de cada item transportado e o quadro "Onde conseguir itens" de `/itens/` | `src/data/items.json` (`obtain`). Onde as fontes divergem (Alfa da Garra Gigantesca, itens sem Alfa confirmado), o texto diz isso e manda conferir no jogo |
| AniimoData (aniimodata.com) | (antes) ícones dos itens transportados | Não é mais usada: desde 2026-12-13 os 31 ícones de `public/img/items/` vêm de prints do jogo enviados por você, em resolução maior. Os Termos deles só proíbem republicar os textos e tabelas e coleta pesada, se um dia precisar de novo |
| Wiki oficial, aviso de fim da Temporada 1 na Steam, GAMES.GG, GameWith, AniimoVerse, Crit Pick | como obter cada forma Prismana | `src/data/prismana.json` (habitat e "Season 1 Keepsakes" vêm da Wiki; o resto, com fonte e data) |
| Vídeos do YouTube | guias, tier list, builds, dicas | skill `guia-aniimo` (título, descrição, capítulos e legenda via yt-dlp), com crédito e data |
| Prints do jogo enviados por você | Sparkling e o que a wiki não mostra; ícones e números dos itens da Temporada 2 | `src/data/creatures.manual.json`, `public/img/items/`, `src/data/items.json` |

Canais do YouTube acompanhados: PK Doomy, Glowbugs TV, Lex e AniimoSync (citados pela tier list do aniimoguide.com), menaceFT (times por Aniimo), ZakkuVerse (sistemas de progressão) e Iamabunny (itens). Acrescente aqui os que você quiser priorizar.

Fontes que bloquearam a leitura automática (403) e por isso não entram: ProGameGuides, Game8.

## Fontes que NÃO podem ser coletadas

- **aniidex.com**: os Termos (seção 4) proíbem robô, coletor ou agente de IA acessar ou extrair conteúdo, montar dataset ou republicar sem permissão escrita. O robots.txt também bloqueia o ClaudeBot.
- **aniimotools.dev**: "Texts, tools and compiled data: reproduction prohibited without permission".

Se algum dos dois der permissão por escrito, registre aqui (data, quem respondeu e o que foi liberado) antes de coletar.

## Rascunhos dos pedidos de permissão

Para você enviar, se quiser. Ajuste o tom e os links.

### aniidex (página de contato: https://aniidex.com/contact/)

> Olá! Sou brasileiro e estou montando um site de fã de Aniimo em português, sem fins comerciais, porque a comunidade daqui tem pouca coisa no nosso idioma. Li os Termos de vocês e vi que a coleta automática exige permissão escrita, por isso estou pedindo antes. A ideia seria usar os dados de jogo do aniidex (stats, formas, evoluções, onde encontrar) para a Anidex em PT-BR, com crédito e link para a página correspondente de vocês em cada criatura. Posso limitar a frequência de acesso ao que vocês preferirem. Se não fizer sentido, tudo bem também. Obrigado!

### aniimotools (Discord do site)

> Oi! Estou fazendo um site de fã brasileiro de Aniimo, sem fins comerciais, e vi que o aniimotools pede permissão para reproduzir dados compilados. Posso usar o calendário de eventos de vocês como referência, com crédito e link em cada evento? Se preferirem que eu só linke para vocês, sem reproduzir nada, também respeito. Valeu!
