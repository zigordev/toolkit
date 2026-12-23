const candidates = [
  'a[href]',
  'button',
  'input',
  'select',
  'textarea',
  'summary',
  'iframe',
  '[contenteditable]',
  '[tabindex]',
].join(',');

function isTabStop(element: HTMLElement): boolean {
  return (
    element.tabIndex >= 0 &&
    !element.matches(':disabled, [inert] *, [data-base-ui-focus-guard]') &&
    element.getClientRects().length > 0 &&
    getComputedStyle(element).visibility !== 'hidden'
  );
}

export function tabStopsIn(root: ParentNode): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(candidates)].filter(isTabStop);
}

export function nextTabStopAfter(start: Element | null, outside: Element): HTMLElement | undefined {
  if (!start) return undefined;
  return tabStopsIn(start.ownerDocument).find(
    (element) =>
      !outside.contains(element) &&
      (start.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0
  );
}
