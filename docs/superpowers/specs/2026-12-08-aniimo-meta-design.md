# Aniimo Meta — design

Data: 2026-12-08 · Status: aprovado na conversa ("pode seguir direto")

## Por quê

A comunidade brasileira de Aniimo tem pouco lugar para pesquisar em português. O objetivo é um site de fã, aberto, em PT-BR, bem completo e premium, atualizado todo dia com eventos, builds, tier list, dicas e uma Anidex com todas as criaturas e variações.

## Metas

- Anidex: todas as criaturas com formas, Sparkling, Prismana, stats, elemento, fraquezas, evolução, onde encontrar, habilidades.
- Tier list (geral e por função), builds por criatura e times, eventos (ativos e próximos), guias e dicas, códigos.
- Atualização diária automática (tarefa agendada do app) e publicação no GitHub Pages.
- Cada criatura, build e evento com URL própria (SEO e prévia ao compartilhar).

## Não-metas (por enquanto)

Mapa interativo, montador de times, simulador de Terra Natal, contas de usuário, comentários.

## Anti-metas

- 3D que atrapalhe achar uma build rápido, principalmente no celular.
- Copiar textos autorais dos outros sites. Textos do jogo (nomes, descrições oficiais) podem ser usados com crédito; textos de análise são escritos por nós.
- Build sem data e sem fonte.

## Abordagens consideradas

- **A) Molde do star-rail-meta** (página única, `data.js`, sem build): simples, mas uma página só para o Google, sem prévia por criatura e com um `data.js` pesado.
- **B) Astro, gerado estático no GitHub Pages (escolhida):** uma página por criatura, build e evento; dados em JSON; o GitHub Actions reconstrói a cada push.
- Descartada: app com servidor (Next.js/Vercel), exagero para conteúdo diário.

## Decisões

- Stack: Astro (estático) + Three.js só no hero; CSS próprio, sem framework de UI.
- Repositório `marlonred/prismana-br` (público), GitHub Pages via Actions, base `/prismana-br/`. Nome do site: Prismana BR (escolhido em 2026-12-08; sem "Aniimo" por regra oficial).
- Dados em `src/data/*.json`, gerados por `tools/` (Node). Commits "Atualização diária AAAA-MM-DD".
- Fontes (revisado no mesmo dia, "caminho C"): os termos do aniidex.com e do aniimotools.dev proíbem coleta e reprodução sem permissão, então eles não são coletados; os pedidos de permissão estão em `docs/fontes.md`. Fontes usadas: anúncios oficiais na Steam, aniimo.com, Aniimo Wiki (Fandom, CC BY-SA), prints do jogo e canais do YouTube (a definir) para tier list, builds e dicas. Builds cruzadas entre fontes; vale a mais recente; sem confirmação recente recebe aviso "pode estar desatualizada".
- Imagens © Pawprint Studio / FunPlus, com crédito no rodapé.

## Direção visual

Referências Awwwards: A Goose Tale (personagem ilustrado em 3D), MemoryQuest (UI de jogo retrô), Atlas Motion (dados com movimento limpo).

- Início: ilha flutuante de Idyll em 3D (Three.js), criaturas orbitando; abaixo "Hoje no jogo".
- Anidex: cartas colecionáveis que inclinam em 3D; Sparkling = carta holográfica.
- Dados: barras de stats, fonte pixel para números, ícones de elemento.
- Paleta: noite índigo, lilás e menta de destaque, dourado só para Sparkling; cores de elemento nos detalhes.
- Tipografia: display arredondada (títulos) + pixel (números) + sans legível (texto).
- `prefers-reduced-motion` desliga 3D e animações; celular recebe versão leve.

## Deixado para quem constrói

Estrutura exata dos JSON, nomes de componentes, detalhes do shader holográfico, ordem das seções da home.
