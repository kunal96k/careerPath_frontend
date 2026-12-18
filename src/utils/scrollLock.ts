let lockCount = 0;
let savedHtmlOverflowY = '';
let savedHtmlPaddingRight = '';

/**
 * Locks root viewport scrolling on <html> without modifying <body> overflow,
 * preserving position: sticky elements (Sidebar, Header, Section Navigation)
 * and preventing horizontal layout shift when the scrollbar hides.
 */
export function lockPageScroll(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  if (lockCount === 0) {
    const html = document.documentElement;
    savedHtmlOverflowY = html.style.overflowY;
    savedHtmlPaddingRight = html.style.paddingRight;

    const scrollbarWidth = window.innerWidth - html.clientWidth;
    html.style.overflowY = 'hidden';
    if (scrollbarWidth > 0) {
      html.style.paddingRight = `${scrollbarWidth}px`;
    }
  }

  lockCount += 1;
}

export function unlockPageScroll(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (lockCount <= 0) return;

  lockCount -= 1;

  if (lockCount === 0) {
    const html = document.documentElement;
    html.style.overflowY = savedHtmlOverflowY;
    html.style.paddingRight = savedHtmlPaddingRight;
  }
}
