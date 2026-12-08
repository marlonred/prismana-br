// Regras de eventos e linha do tempo. Funções puras: testadas em tests/logic.test.mjs.
import { TIME_ZONE as TZ } from '../config.ts';

export type EventStatus = 'ativo' | 'em-breve' | 'encerrado';
export type EventKind = 'temporada' | 'evento' | 'manutencao' | 'modo' | 'loja';

export interface GameEvent {
  slug: string;
  title: string;
  kind: EventKind;
  /** ISO 8601 com fuso (ex.: 2026-12-10T10:00:00-04:00). null = data não anunciada. */
  start: string | null;
  end: string | null;
  /** Texto quando o horário exato não foi anunciado (ex.: "após a manutenção"). */
  timeNote?: string;
  summary: string;
  details: string[];
  source: { name: string; url: string };
}

export interface TimelineBar { slug: string; title: string; kind: EventKind; status: EventStatus; left: number; width: number }

export function statusOf(ev: Pick<GameEvent, 'start' | 'end'>, now: Date): EventStatus {
  const t = now.getTime();
  if (ev.end && Date.parse(ev.end) <= t) return 'encerrado';
  if (ev.start && Date.parse(ev.start) > t) return 'em-breve';
  return 'ativo';
}

export const STATUS_LABEL: Record<EventStatus, string> = { ativo: 'Acontecendo', 'em-breve': 'Em breve', encerrado: 'Encerrado' };

/** "10/12, 20:00" no horário de Brasília. */
export function formatBrt(iso: string | null, withTime = true): string {
  if (!iso) return 'a anunciar';
  const opts: Intl.DateTimeFormatOptions = { timeZone: TZ, day: '2-digit', month: '2-digit', ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}) };
  return new Intl.DateTimeFormat('pt-BR', opts).format(new Date(iso));
}

/** Início formatado: só a data quando o horário exato não foi anunciado (timeNote). */
export const startLabel = (e: Pick<GameEvent, 'start' | 'timeNote'>): string =>
  e.start ? formatBrt(e.start, !e.timeNote) : 'já aberto';

/** Período legível: "até 09/12, 19:30", "a partir de 10/12 (após a manutenção)" ou "X até Y". */
export function periodLabel(e: Pick<GameEvent, 'start' | 'end' | 'timeNote'>): string {
  const note = e.timeNote ? ` (${e.timeNote})` : '';
  if (!e.start && e.end) return `até ${formatBrt(e.end)}`;
  if (e.start && !e.end) return `a partir de ${startLabel(e)}${note}`;
  return `${startLabel(e)} até ${formatBrt(e.end)}${note}`;
}

/** Ordem de leitura: acontecendo (termina antes primeiro), em breve (começa antes primeiro), encerrados. */
export function sortForDisplay(events: GameEvent[], now: Date): GameEvent[] {
  const rank: Record<EventStatus, number> = { ativo: 0, 'em-breve': 1, encerrado: 2 };
  const key = (e: GameEvent) => {
    const s = statusOf(e, now);
    const ref = s === 'em-breve' ? e.start : e.end;
    return [rank[s], ref ? Date.parse(ref) : Number.MAX_SAFE_INTEGER] as const;
  };
  return [...events].sort((a, b) => {
    const [ra, ta] = key(a);
    const [rb, tb] = key(b);
    return ra - rb || (rank.encerrado === ra ? tb - ta : ta - tb);
  });
}

/** Posições (em %) das barras numa janela de dias ao redor de hoje. */
export function timelineBars(events: GameEvent[], now: Date, daysBefore = 7, daysAfter = 21): { bars: TimelineBar[]; nowLeft: number; from: Date; to: Date } {
  const DAY = 86_400_000;
  const from = now.getTime() - daysBefore * DAY;
  const to = now.getTime() + daysAfter * DAY;
  const span = to - from;
  const clamp = (v: number) => Math.min(100, Math.max(0, v));
  const bars = events
    .filter((e) => e.start || e.end)
    .map((e) => {
      const s = e.start ? Date.parse(e.start) : from;
      const en = e.end ? Date.parse(e.end) : to;
      return { e, s, en };
    })
    .filter(({ s, en }) => en > from && s < to)
    .map(({ e, s, en }) => {
      const left = clamp(((s - from) / span) * 100);
      const right = clamp(((en - from) / span) * 100);
      return { slug: e.slug, title: e.title, kind: e.kind, status: statusOf(e, now), left, width: Math.max(right - left, 1.5) };
    });
  return { bars, nowLeft: ((now.getTime() - from) / span) * 100, from: new Date(from), to: new Date(to) };
}
