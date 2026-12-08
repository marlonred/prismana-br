// Inclinação 3D das cartas. Só com mouse/caneta (no toque a carta fica parada, para não
// atrapalhar a rolagem) e nunca com "reduzir movimento" ligado.
const MAX_TILT_DEG = 12;
let bound = false;

export function bindTilt(root: ParentNode = document): void {
  if (bound || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  bound = true;
  root.addEventListener('pointermove', (e) => {
    const ev = e as PointerEvent;
    if (ev.pointerType === 'touch') return;
    const card = (ev.target as Element | null)?.closest<HTMLElement>('[data-tilt]');
    if (!card) return;
    const r = card.getBoundingClientRect();
    const px = (ev.clientX - r.left) / r.width;
    const py = (ev.clientY - r.top) / r.height;
    card.style.setProperty('--rx', `${(px - 0.5) * 2 * MAX_TILT_DEG}deg`);
    card.style.setProperty('--ry', `${(0.5 - py) * 2 * MAX_TILT_DEG}deg`);
    card.style.setProperty('--mx', `${px * 100}%`);
    card.style.setProperty('--my', `${py * 100}%`);
  }, { passive: true });
  root.addEventListener('pointerout', (e) => {
    const card = (e.target as Element | null)?.closest<HTMLElement>('[data-tilt]');
    const to = (e as PointerEvent).relatedTarget as Node | null;
    if (!card || (to && card.contains(to))) return;
    card.style.setProperty('--rx', '0deg');
    card.style.setProperty('--ry', '0deg');
  });
}
