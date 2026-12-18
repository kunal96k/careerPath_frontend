export interface TriggerRectLike {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

export interface FloatingMenuSize {
  width: number;
  height: number;
}

export interface ViewportSize {
  width: number;
  height: number;
}

export interface FloatingMenuPosition {
  top: number;
  left: number;
  maxHeight: number;
  placement: 'bottom' | 'top';
}

export interface FloatingMenuPositionOptions {
  margin?: number;
  gap?: number;
  minMaxHeight?: number;
}

/**
 * Computes fixed viewport coordinates for a portaled table/dropdown action menu
 * so it stays inside the viewport and flips upward when space below is tight.
 */
export function computeFloatingMenuPosition(
  triggerRect: TriggerRectLike,
  menuSize: FloatingMenuSize,
  viewport: ViewportSize,
  options: FloatingMenuPositionOptions = {}
): FloatingMenuPosition {
  const margin = options.margin ?? 12;
  const gap = options.gap ?? 6;
  const minMaxHeight = options.minMaxHeight ?? 120;

  const spaceBelow = viewport.height - triggerRect.bottom - margin - gap;
  const spaceAbove = triggerRect.top - margin - gap;
  const openUpward = spaceBelow < menuSize.height && spaceAbove > spaceBelow;

  const availableVertical = Math.max(minMaxHeight, openUpward ? spaceAbove : spaceBelow);
  const renderedHeight = Math.min(menuSize.height, availableVertical);

  const rawTop = openUpward ? triggerRect.top - gap - renderedHeight : triggerRect.bottom + gap;
  const maxTop = Math.max(margin, viewport.height - margin - renderedHeight);
  const top = Math.max(margin, Math.min(rawTop, maxTop));

  const preferredLeft = triggerRect.right - menuSize.width;
  const maxLeft = Math.max(margin, viewport.width - menuSize.width - margin);
  const left = Math.max(margin, Math.min(preferredLeft, maxLeft));

  return {
    top: Math.round(top),
    left: Math.round(left),
    maxHeight: Math.round(availableVertical),
    placement: openUpward ? 'top' : 'bottom',
  };
}
