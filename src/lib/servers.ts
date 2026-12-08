// Os três servidores de Aniimo e seus horários vistos do Brasil. Fusos dos anúncios oficiais
// (Aniimo-Americas UTC-4, Aniimo-Europe UTC+0, Aniimo-Apac UTC+8). O reset diário às 4h do
// horário do servidor vem dos guias da comunidade; o jogo mostra a contagem oficial.
// Funções puras, testadas em tests/logic.test.mjs.

export type ServerId = 'na' | 'eu' | 'asia';

export interface Server { id: ServerId; name: string; nameEn: string; game: string; utcOffset: number }

export const SERVERS: Server[] = [
  { id: 'na', name: 'Américas', nameEn: 'Americas', game: 'Aniimo-Americas', utcOffset: -4 },
  { id: 'eu', name: 'Europa', nameEn: 'Europe', game: 'Aniimo-Europe', utcOffset: 0 },
  { id: 'asia', name: 'Ásia-Pacífico', nameEn: 'Asia-Pacific', game: 'Aniimo-Apac', utcOffset: 8 },
];
export const DEFAULT_SERVER: ServerId = 'na';
export const RESET_HOUR = 4;
const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const MONDAY = 1;

export const serverById = (id: string): Server => SERVERS.find((s) => s.id === id) ?? SERVERS[0];

export const offsetLabel = (h: number): string => `UTC${h === 0 ? '+0' : h > 0 ? `+${h}` : `−${Math.abs(h)}`}`;

/** Próximo reset diário (4h no horário do servidor) depois de `now`. */
export function nextDailyReset(server: Server, now: Date): Date {
  const local = new Date(now.getTime() + server.utcOffset * HOUR);
  const resetLocal = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate(), RESET_HOUR);
  const next = resetLocal <= local.getTime() ? resetLocal + DAY : resetLocal;
  return new Date(next - server.utcOffset * HOUR);
}

/** Próximo reset semanal (segunda, 4h no horário do servidor). */
export function nextWeeklyReset(server: Server, now: Date): Date {
  let t = nextDailyReset(server, now);
  while (new Date(t.getTime() + server.utcOffset * HOUR).getUTCDay() !== MONDAY) t = new Date(t.getTime() + DAY);
  return t;
}

/** Hora do reset diário vista de um fuso fixo (ex.: Brasília = -3), como "05:00". */
export function resetClockIn(server: Server, viewerOffset: number): string {
  const h = (((RESET_HOUR - server.utcOffset + viewerOffset) % 24) + 24) % 24;
  return `${String(h).padStart(2, '0')}:00`;
}

/** O reset do servidor cai no dia anterior para quem vê de `viewerOffset`? */
export const resetIsPreviousDay = (server: Server, viewerOffset: number): boolean => RESET_HOUR - server.utcOffset + viewerOffset < 0;

export interface PerServerTimes { start?: string | null; end?: string | null }

/** Horários de um evento num servidor: usa os específicos se existirem, senão os gerais. */
export function eventTimesFor<T extends { start: string | null; end: string | null; servers?: Partial<Record<ServerId, PerServerTimes>> }>(
  ev: T,
  id: ServerId,
): { start: string | null; end: string | null } {
  const s = ev.servers?.[id];
  return { start: s?.start ?? ev.start, end: s?.end ?? ev.end };
}
