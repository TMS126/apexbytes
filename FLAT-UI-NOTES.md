# Flat UI: borders, rings and focus

`app/flat-ui.css` is the **single source of truth** for borders, rings and focus.
It is imported last in `app/layout.tsx` and is deliberately unlayered so it wins
over Tailwind's `@layer utilities` without specificity chains.

## What it does

1. Zeroes Tailwind's ring variables (`--tw-ring-shadow`, `--tw-ring-offset-shadow`,
   `--tw-inset-ring-shadow`, `--tw-ring-color`) for every element and pseudo-element.
2. Sets `border-width: 0 !important` on every element except the functional list below.
   The trailing `:not(#abh-keep-out)` is a no-op specificity booster so a future
   hand-written class rule with `!important` cannot resurrect a border.
3. Removes baked-in "1px shadow rings" (`[class*="0_0_0_1px"]` etc.).
4. Replaces keyboard focus outlines/rings with a soft tint.
5. Gives borderless icon controls (notice bell, scroll cues, gallery menu button)
   a soft neutral fill so they remain visible.

## Borders that are kept on purpose

- text inputs, textareas, selects: bottom underline / field box
- checkboxes, radios, switches (`[role="checkbox"]`, `[role="switch"]`, `[role="radio"]`)
- combobox triggers and listbox buttons
- tables, `<hr>`
- dashed upload drop zones (`.border-dashed`)
- error alerts (`.abh-error-alert`)

## Opting an element back in

Add `data-keep-border` to the element. That is the supported escape hatch —
do not add `!important` border rules in other CSS files.

## Rules for new UI

- Do not add `border`, `ring-*`, `outline` or `shadow-[0_0_0_1px]` to buttons,
  cards, pills or scroll cues.
- Separate surfaces with background fills (`bg-card`, `bg-muted`) or spacing.
- Focus states use the built-in soft tint; only form fields may show a focus line.
- Elevation shadows are still fine on floating layers (menus, dialogs, toasts),
  but flat cards should not cast tight, border-like halos.
