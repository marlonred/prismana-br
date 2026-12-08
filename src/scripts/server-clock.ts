// Relógio ao vivo dos servidores e servidor escolhido (salvo no navegador).
import { serverById, nextDailyReset, type ServerId } from '../lib/servers';
import { formatCountdown } from './live-status';

const KEY = 'prismana-server';
const BRT_OFFSET = -3; // Brasília, sem horário de verão
const HOUR = 3_600_000;
const pad = (n: number) => String(n).padStart(2, '0');
/** "HH:MM" de `now` num fuso fixo em horas. */
const clockAt = (now: Date, offset: number): string => {
  const t = new Date(now.getTime() + offset * HOUR);
  return `${pad(t.getUTCHours())}:${pad(t.getUTCMinutes())}`;
};

export function currentServer(): ServerId {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'eu' || v === 'asia' || v === 'na' ? v : 'na';
  } catch {
    return 'na'; // navegação privada sem localStorage
  }
}

function select(id: ServerId): void {
  try { localStorage.setItem(KEY, id); } catch { /* sem localStorage: vale só nesta página */ }
  document.documentElement.dataset.server = id;
  document.querySelectorAll<HTMLElement>('[data-server-clock] [data-server]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.server === id)));
}

function tick(): void {
  const now = new Date();
  document.querySelectorAll<HTMLElement>('[data-server-clock] [data-server]').forEach((b) => {
    const s = serverById(b.dataset.server as string);
    const el = b.querySelector<HTMLElement>('[data-server-now]');
    if (el) el.textContent = clockAt(now, s.utcOffset);
    const brt = b.querySelector<HTMLElement>('[data-brt-now]');
    if (brt) brt.textContent = clockAt(now, BRT_OFFSET);
    const cd = b.querySelector<HTMLElement>('[data-reset-offset]');
    if (cd) cd.textContent = formatCountdown(nextDailyReset(s, now).getTime() - now.getTime());
  });
}

export function startServerClock(): void {
  select(currentServer());
  document.querySelectorAll<HTMLElement>('[data-server-clock] [data-server]').forEach((b) =>
    b.addEventListener('click', () => select(b.dataset.server as ServerId)),
  );
  tick();
  setInterval(() => { if (!document.hidden) tick(); }, 1000);
}
