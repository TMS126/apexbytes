// components/quote-calculator/quote-grid.ts

// ── Shared embedded cart grid ──────────────────────────────────────────────
// ONE column template for the header row and every item row, so columns can
// never drift apart or overlap:
//   basket | service | unit | qty | total | remove
export const QUOTE_GRID_COLS =
  "md:grid-cols-[2rem_minmax(0,2.2fr)_minmax(5rem,1fr)_minmax(7.5rem,1fr)_minmax(4.5rem,.8fr)_2rem]"
