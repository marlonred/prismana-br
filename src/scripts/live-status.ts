// O site é gerado uma vez por dia; este script corrige no navegador o status dos eventos
// (Acontecendo / Em breve / Encerrado) e as contagens regressivas, para não ficarem velhos
// entre uma atualização e outra.
import { statusOf } from '../lib/events';
import { STATUS_TEXT } from '../i18n';

const isEn = (): boolean => document.documentElement.lang.startsWith('en');

const pad = (n: number) => String(n).padStart(2, '0');

export function formatCountdown(ms: number): string {
  if (ms <= 0) return isEn() ? 'now' : 'agora';
  const s = Math.floor(ms / 1000);
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  return d > 0 ? `${d}d ${pad(h)}h ${pad(m)}min` : `${pad(h)}h ${pad(m)}min ${pad(s % 60)}s`;
}

function refresh(): void {
  const now = new Date();
  document.querySelectorAll<HTMLElement>('[data-ev-start], [data-ev-end]').forEach((el) => {
    const s = statusOf({ start: el.dataset.evStart || null, end: el.dataset.evEnd || null }, now);
    el.dataset.s = s;
    const label = el.querySelector<HTMLElement>('[data-status-label]');
    if (label) { label.dataset.s = s; label.textContent = STATUS_TEXT[isEn() ? 'en' : 'pt'][s]; }
  });
  document.querySelectorAll<HTMLElement>('[data-countdown]').forEach((el) => {
    el.textContent = formatCountdown(Date.parse(el.dataset.countdown as string) - now.getTime());
  });
}

export function startLiveStatus(): void {
  refresh();
  // Atualiza a cada segundo só com a aba visível; ao voltar para a aba, corrige na hora.
  setInterval(() => { if (!document.hidden) refresh(); }, 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
}
