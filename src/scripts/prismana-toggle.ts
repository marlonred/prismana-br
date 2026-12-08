// Botão "Prismana" das cartas da Anidex: vira a carta para a forma Prismana sem sair da lista.
// O link da carta passa a abrir a ficha já nessa forma (#prismana, lido em anidex/[slug].astro).
let bound = false;

export function setPrismana(shell: HTMLElement, on: boolean): void {
  shell.classList.toggle('show-pr', on);
  shell.querySelector('[data-pr-toggle]')?.setAttribute('aria-pressed', String(on));
  const link = shell.querySelector<HTMLAnchorElement>('a[data-href]');
  if (link) link.href = `${link.dataset.href}${on ? '#prismana' : ''}`;
}

export function bindPrismanaToggle(root: ParentNode = document): void {
  if (bound) return;
  bound = true;
  root.addEventListener('click', (e) => {
    const btn = (e.target as Element | null)?.closest<HTMLButtonElement>('[data-pr-toggle]');
    const shell = btn?.closest<HTMLElement>('.card-shell');
    if (!btn || !shell) return;
    e.preventDefault();
    setPrismana(shell, !shell.classList.contains('show-pr'));
  });
}
