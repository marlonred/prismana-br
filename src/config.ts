// Nome escolhido pelo dono do site. As diretrizes oficiais da Pawprint não permitem "Aniimo" no nome de
// site/app sem permissão escrita, por isso o nome do site não leva a palavra.
export const SITE_NAME = 'Prismana BR';
export const SITE_TAGLINE = 'Guia brasileiro de Aniimo: eventos, Anidex, builds e tier list.';

// Aviso exigido pelas Aniimo Derivative Works Guidelines.
export const OFFICIAL_NOTICE = '©Pawprint Interactive Entertainment Pte. Ltd.,fan-made, not official';

// Total oficial de Aniimo no jogo, usado para mostrar o progresso da Anidex.
export const GAME_TOTAL_ANIIMO = 126;

// Horário de referência do site: Brasília. Servidor Americas = UTC-4 (1h antes de Brasília).
export const TIME_ZONE = 'America/Sao_Paulo';

export const NAV = [
  { href: '', label: 'Hoje' },
  { href: 'anidex/', label: 'Anidex' },
  { href: 'eventos/', label: 'Eventos' },
  { href: 'tier-list/', label: 'Tier list' },
  { href: 'builds/', label: 'Builds' },
  { href: 'guias/', label: 'Guias' },
] as const;

/** Prefixa um caminho interno com o base do Astro (GitHub Pages serve em /<repo>/). */
export const url = (p = '') => `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${p.replace(/^\//, '')}`;
