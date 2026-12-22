/**
 * Call just before a list row is removed, so keyboard users keep their place.
 * Moves focus to the row next to it (never to its Remove button, because a held Enter key would then
 * remove one row after another), or to the drawer's Close button or the page when no row is left.
 */
export function focusNeighbor(row: Element) {
  const next = row.nextElementSibling ?? row.previousElementSibling;
  const target = next ?? row.closest('dialog')?.querySelector('button') ?? document.getElementById('main');
  if (target instanceof HTMLElement) target.focus({ preventScroll: next === null });
}
