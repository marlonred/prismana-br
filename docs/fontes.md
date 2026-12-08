# Fontes de dados e regras de uso

Revisado em 2026-12-08. Vale para o site, para os coletores em `tools/` e para a tarefa diária.

## Regras oficiais (Pawprint)

As [Aniimo Derivative Works Guidelines](https://www.aniimo.com/aniimo-derivative-works-guidelines) permitem sites de fã, bancos de dados e guias, com estas condições:

- Aviso visível: `©Pawprint Interactive Entertainment Pte. Ltd.,fan-made, not official` (está no rodapé).
- **Sem "Aniimo" no nome do site, domínio, app ou perfil** sem permissão escrita. Por isso o nome de trabalho é "Idília BR".
- Pode: prints e gravações do jogo; mostrar ícones e imagens do jogo de forma razoável; registrar o que aparece no jogo (atributos, drops).
- Não pode: datamining, arquivos vazados, oferecer artes para download, scraping não autorizado, treinar IA ou montar dataset, anúncios no site (só anúncio de plataforma de vídeo e doação em live são liberados).
- Contato para permissões: support@aniimo.com (vale só resposta escrita de representante autorizado).

## Fontes liberadas

| Fonte | O que vem dela | Como |
|---|---|---|
| Anúncios oficiais na Steam (appid 4126040) | eventos, datas, patch notes, respostas dos devs | `npm run collect:steam` (API pública de notícias) |
| aniimo.com | anúncios e calendário oficial | leitura manual |
| [Aniimo Wiki (Fandom)](https://aniimo.fandom.com) | número, elemento, função, estágio, formas, habilidades | `npm run collect:wiki` (API MediaWiki; licença CC BY-SA, com crédito) |
| Prints do jogo enviados por você | nome em PT-BR, atributos, artes, Sparkling | registrados em `src/data/creatures.manual.json` |
| Canais do YouTube indicados por você | tier list, builds, dicas | título, descrição e legenda, com crédito e data |

Canais do YouTube acompanhados: *(a definir)*.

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
