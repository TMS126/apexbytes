// components/services-page/search-bar-viewport.ts
const MOBILE_RESULTS_MAX_HEIGHT = 320
const MOBILE_RESULTS_VIEWPORT_GAP = 18
const MIN_USABLE_RESULTS_HEIGHT = 96

function clampAvailableHeight(availableHeight: number): number {
  return Math.max(0, Math.min(MOBILE_RESULTS_MAX_HEIGHT, availableHeight))
}

export function getMobileSearchResultsMaxHeight(
  anchorBottom: number,
  viewportHeight: number,
  viewportOffsetTop = 0,
): number {
  const viewportBottom = viewportOffsetTop + viewportHeight
  const availableHeight = viewportBottom - anchorBottom - MOBILE_RESULTS_VIEWPORT_GAP
  return clampAvailableHeight(availableHeight)
}

export function getMobileSearchResultsPlacement(
  anchorTop: number,
  anchorBottom: number,
  viewportHeight: number,
  viewportOffsetTop = 0,
): { opensDown: boolean; maxHeight: number } {
  const viewportBottom = viewportOffsetTop + viewportHeight
  const heightBelow = clampAvailableHeight(viewportBottom - anchorBottom - MOBILE_RESULTS_VIEWPORT_GAP)
  const heightAbove = clampAvailableHeight(anchorTop - viewportOffsetTop - MOBILE_RESULTS_VIEWPORT_GAP)

  const opensDown = heightBelow >= MIN_USABLE_RESULTS_HEIGHT
    || (heightAbove < MIN_USABLE_RESULTS_HEIGHT && heightBelow >= heightAbove)

  return {
    opensDown,
    maxHeight: opensDown ? heightBelow : heightAbove,
  }
}

// Keeps the anchor edges inside the visible viewport, so a panel measured from
// an off-screen input still lands on screen.
export function clampAnchorToViewport(
  anchorTop: number,
  anchorBottom: number,
  viewportHeight: number,
  viewportOffsetTop = 0,
): { top: number; bottom: number } {
  const viewportBottom = viewportOffsetTop + viewportHeight
  const clamp = (y: number) => Math.max(viewportOffsetTop, Math.min(viewportBottom, y))
  return { top: clamp(anchorTop), bottom: clamp(anchorBottom) }
}
