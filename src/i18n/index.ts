// Idiomas do site: português (raiz) e inglês (/en/). Rótulos compartilhados, datas e rotas.
// Os textos de cada página ficam na própria view (src/views/), num objeto { pt, en }.
import { TIME_ZONE } from '../config.ts';

export type Lang = 'pt' | 'en';
export const LANGS: Lang[] = ['pt', 'en'];

/** Seções com nome diferente em cada idioma (o resto do caminho é igual). */
const SEGMENTS: [pt: string, en: string][] = [['eventos', 'events'], ['guias', 'guides'], ['prismanas-limitadas', 'limited-prismana'], ['itens', 'items']];

const base = (): string => import.meta.env.BASE_URL.replace(/\/$/, '');

/** Caminho interno escrito em PT ("eventos/x/") -> endereço completo no idioma pedido. */
export function href(lang: Lang, ptPath = ''): string {
  const clean = ptPath.replace(/^\//, '');
  if (lang === 'pt') return `${base()}/${clean}`;
  const [first, ...rest] = clean.split('/');
  const seg = SEGMENTS.find(([pt]) => pt === first)?.[1] ?? first;
  return `${base()}/en/${[seg, ...rest].join('/')}`;
}

/** Endereço da mesma página no outro idioma (para o botão de bandeira). */
export function switchPath(pathname: string, to: Lang): string {
  const rel = pathname.replace(base(), '').replace(/^\/+/, '');
  if (to === 'pt') {
    const noEn = rel.replace(/^en(\/|$)/, '');
    const [first, ...rest] = noEn.split('/');
    const seg = SEGMENTS.find(([, en]) => en === first)?.[0] ?? first;
    return `${base()}/${[seg, ...rest].join('/')}`;
  }
  return /^en(\/|$)/.test(rel) ? `${base()}/${rel}` : href('en', rel);
}

export const langOf = (pathname: string): Lang => (/^en(\/|$)/.test(pathname.replace(base(), '').replace(/^\/+/, '')) ? 'en' : 'pt');

// ---- Rótulos do jogo -------------------------------------------------------------------

const ELEMENT: Record<Lang, Record<string, string>> = {
  pt: { holy: 'Luz', fire: 'Fogo', ice: 'Gelo', dark: 'Trevas', electric: 'Elétrico', grass: 'Grama', water: 'Água', rock: 'Rocha', wind: 'Vento' },
  en: { holy: 'Light', fire: 'Fire', ice: 'Ice', dark: 'Dark', electric: 'Electric', grass: 'Grass', water: 'Water', rock: 'Rock', wind: 'Wind' },
};
const ROLE: Record<Lang, Record<string, string>> = {
  pt: { dps: 'DPS', heal: 'Cura', support: 'Suporte', break: 'Quebra', regen: 'Regen' },
  en: { dps: 'DPS', heal: 'Healer', support: 'Support', break: 'Breaker', regen: 'Regen' },
};
const STAGE: Record<Lang, Record<number, string>> = {
  pt: { 1: 'Lumin', 2: 'Gamma', 3: 'Nova', 4: 'Lendário' },
  en: { 1: 'Lumin', 2: 'Gamma', 3: 'Nova', 4: 'Legendary' },
};
export const STAT_LABEL: Record<Lang, Record<string, string>> = {
  pt: { hp: 'PV', atk: 'ATQ', brk: 'QUEBRA', pdef: 'DEF F.', mdef: 'DEF M.', regen: 'REGEN.' },
  en: { hp: 'HP', atk: 'ATK', brk: 'BREAK', pdef: 'P.DEF', mdef: 'M.DEF', regen: 'REGEN' },
};

export const elementName = (e: string, lang: Lang): string => ELEMENT[lang][e] ?? e;
export const roleName = (r: string, lang: Lang): string => ROLE[lang][r] ?? r;
export const stageName = (s: number, lang: Lang): string => STAGE[lang][s] ?? (lang === 'en' ? `Stage ${s}` : `Estágio ${s}`);

// ---- Datas (sempre no horário de Brasília, que é a referência do site) -------------------

/** PT: "10/12, 20:00". EN: "Dec 10, 20:00". */
export function formatDate(iso: string | null, lang: Lang, withTime = true): string {
  if (!iso) return lang === 'en' ? 'TBA' : 'a anunciar';
  const d = new Date(iso);
  if (lang === 'pt') {
    return new Intl.DateTimeFormat('pt-BR', { timeZone: TIME_ZONE, day: '2-digit', month: '2-digit', ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}) }).format(d);
  }
  const day = new Intl.DateTimeFormat('en-US', { timeZone: TIME_ZONE, month: 'short', day: 'numeric' }).format(d);
  if (!withTime) return day;
  const time = new Intl.DateTimeFormat('en-GB', { timeZone: TIME_ZONE, hour: '2-digit', minute: '2-digit' }).format(d);
  return `${day}, ${time}`;
}

/** Data "AAAA-MM-DD" dos JSON (meio-dia em Brasília, para não virar o dia anterior). */
export const formatDay = (ymd: string, lang: Lang): string => formatDate(`${ymd}T12:00:00-03:00`, lang, false);

/** Campo traduzido: no inglês usa `<campo>En` quando existe; senão, o original. */
export function tr(obj: object, field: string, lang: Lang): string {
  const o = obj as Record<string, unknown>;
  const en = o[`${field}En`];
  return String(lang === 'en' && typeof en === 'string' && en ? en : o[field] ?? '');
}
export function trList(obj: object, field: string, lang: Lang): string[] {
  const o = obj as Record<string, unknown>;
  const en = o[`${field}En`];
  return (lang === 'en' && Array.isArray(en) && en.length ? en : o[field] ?? []) as string[];
}

// ---- Eventos ------------------------------------------------------------------------------

export const STATUS_TEXT: Record<Lang, Record<'ativo' | 'em-breve' | 'encerrado', string>> = {
  pt: { ativo: 'Acontecendo', 'em-breve': 'Em breve', encerrado: 'Encerrado' },
  en: { ativo: 'Live now', 'em-breve': 'Coming soon', encerrado: 'Ended' },
};

interface Period { start: string | null; end: string | null; timeNote?: string; timeNoteEn?: string }

/** Período legível no idioma: "até 09/12, 19:30" / "until Dec 9, 19:30", com a observação de horário. */
export function periodText(e: Period, lang: Lang): string {
  const note = tr(e, 'timeNote', lang);
  const n = note ? ` (${note})` : '';
  const en = lang === 'en';
  const start = e.start ? formatDate(e.start, lang, !e.timeNote) : en ? 'already open' : 'já aberto';
  if (!e.start && e.end) return `${en ? 'until' : 'até'} ${formatDate(e.end, lang)}`;
  if (e.start && !e.end) return `${en ? 'from' : 'a partir de'} ${start}${n}`;
  return `${start} ${en ? 'to' : 'até'} ${formatDate(e.end, lang)}${n}`;
}

// ---- Textos do layout -----------------------------------------------------------------

export const LAYOUT = {
  pt: {
    htmlLang: 'pt-BR', ogLocale: 'pt_BR',
    tagline: 'Guia brasileiro de Aniimo: eventos, Anidex, builds, itens e tier list.',
    homeTitle: 'guia brasileiro de Aniimo',
    skip: 'Pular para o conteúdo',
    home: 'página inicial',
    sections: 'Seções',
    nav: [['', 'Hoje'], ['anidex/', 'Anidex'], ['eventos/', 'Eventos'], ['prismanas-limitadas/', 'Limitadas'], ['tier-list/', 'Tier list'], ['builds/', 'Builds'], ['itens/', 'Itens'], ['guias/', 'Guias']] as [string, string][],
    about: 'Site de fã brasileiro, sem fins comerciais e sem ligação com a Pawprint Studio ou a FunPlus. Confira decisões importantes no jogo e nos canais oficiais.',
    sources: 'Fontes: anúncios oficiais na Steam e no site oficial; dados de criaturas da Wiki oficial de Aniimo; guias e tier lists da comunidade, com crédito em cada página; prints enviados pela comunidade.',
    switchLabel: 'Read this page in English',
    switchShort: 'EN',
  },
  en: {
    htmlLang: 'en', ogLocale: 'en_US',
    tagline: 'Aniimo guide: events, Anidex, builds and tier list, updated daily.',
    homeTitle: 'Aniimo guide',
    skip: 'Skip to content',
    home: 'home page',
    sections: 'Sections',
    nav: [['', 'Today'], ['anidex/', 'Anidex'], ['eventos/', 'Events'], ['prismanas-limitadas/', 'Limited'], ['tier-list/', 'Tier list'], ['builds/', 'Builds'], ['itens/', 'Items'], ['guias/', 'Guides']] as [string, string][],
    about: 'A Brazilian fan site, non-commercial and not affiliated with Pawprint Studio or FunPlus. Double-check important decisions in the game and on official channels.',
    sources: 'Sources: official announcements on Steam and the official site; creature data from the official Aniimo Wiki; community guides and tier lists, credited on each page; screenshots sent by the community.',
    switchLabel: 'Ler esta página em português',
    switchShort: 'PT',
  },
} as const;
