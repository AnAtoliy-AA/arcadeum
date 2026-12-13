/**
 * Moves focus to the main landmark after the banner or dialog closes for
 * good, so keyboard and screen reader users are not dropped on <body>.
 */
export function focusMainContent(): void {
  if (typeof document === 'undefined') return;
  requestAnimationFrame(() => {
    const main = document.getElementById('main-content');
    if (!main) return;
    if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
    main.focus({ preventScroll: true });
  });
}
