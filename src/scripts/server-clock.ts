// Relógio ao vivo dos servidores e servidor escolhido (salvo no navegador).
import { serverById, nextDailyReset, type ServerId } from '../lib/servers';
import { formatCountdown } from './live-status';

const KEY = 'prismana-server';
const pad = (n: number) => String(n).padStart(2, '0');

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
    const local = new Date(now.getTime() + s.utcOffset * 3_600_000);
    const el = b.querySelector<HTMLElement>('[data-server-now]');
    if (el) el.textContent = `${pad(local.getUTCHours())}:${pad(local.getUTCMinutes())}`;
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
