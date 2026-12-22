const MIN_TOP_INSET = 12
const MAX_TOP_INSET = 96
const RESULTS_MAX_VIEWPORT_RATIO = 0.55
const PANEL_BOTTOM_GAP = 12
const INPUT_AND_GAP_HEIGHT = 64

export type FloatingSearchViewportLayout = {
  top: number
  dialogMaxHeight: number
  resultsMaxHeight: number
}

export function getFloatingSearchViewportLayout(
  viewportHeight: number,
  viewportOffsetTop = 0,
): FloatingSearchViewportLayout {
  const visibleHeight = Math.max(0, viewportHeight)
  const topInset = Math.min(MAX_TOP_INSET, Math.max(MIN_TOP_INSET, Math.round(visibleHeight * 0.12)))
  const top = viewportOffsetTop + topInset
  const visibleBottom = viewportOffsetTop + visibleHeight
  const dialogMaxHeight = Math.max(0, visibleBottom - top - PANEL_BOTTOM_GAP)
  const resultsMaxHeight = Math.max(
    0,
    Math.min(Math.floor(visibleHeight * RESULTS_MAX_VIEWPORT_RATIO), dialogMaxHeight - INPUT_AND_GAP_HEIGHT),
  )

  return { top, dialogMaxHeight, resultsMaxHeight }
}
