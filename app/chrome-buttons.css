/* app/chrome-buttons.css */
/* Loaded last. Lives in the same "base" layer as pills.css / no-borders.css so its
   !important beats theirs; the 8x :root prefix beats their specificity. */

:root {
  --chrome-rest: color-mix(in srgb, var(--foreground) 6%, transparent);
  --chrome-hover: color-mix(in srgb, var(--foreground) 9%, transparent);
  --chrome-press: color-mix(in srgb, var(--foreground) 16%, transparent);
  --chrome-ease: 160ms cubic-bezier(0.2, 0, 0, 1);

  /* Text colours for the brand-coloured buttons. */
  --accent-quote: var(--brand-blue);
  --accent-whatsapp: var(--brand-whatsapp, #25d366);
  --on-accent-quote: #fff;

  /* Real brand colours for other companies' buttons (text and icon only). */
  --brand-facebook: #1877f2;
  --brand-instagram: #e4405f;
  --brand-linkedin: #0a66c2;
  --brand-youtube: #ff0000;
  --brand-adobe: var(--brand-adobe-pdf-red, #ec1c24);

  /* Flat acrylic nav: dark see-through tint + medium blur. No sheen, no glow. */
  --nav-acrylic-tint: color-mix(in srgb, var(--background) 42%, transparent);
  --nav-acrylic-blur: 12px;

  /* Pop-up drop shadow: used by the two home hero buttons only. */
  --btn-hover-shadow: 0 14px 28px -12px rgba(0, 0, 0, 0.28), 0 4px 10px -5px rgba(0, 0, 0, 0.16);

  /* Coloured action shadows were glows, so they are off. */
  --shadow-action-brand: none;
  --shadow-action-whatsapp: none;
}
:root.dark {
  --chrome-rest: color-mix(in srgb, var(--foreground) 9%, transparent);
  --chrome-hover: color-mix(in srgb, var(--foreground) 13%, transparent);
  --chrome-press: color-mix(in srgb, var(--foreground) 21%, transparent);
  --accent-quote: var(--brand-orange);
  --on-accent-quote: var(--on-brand-orange, #fff);
  --nav-acrylic-tint: color-mix(in srgb, var(--background) 56%, transparent);
  --btn-hover-shadow: 0 14px 28px -12px rgba(0, 0, 0, 0.66), 0 4px 10px -5px rgba(0, 0, 0, 0.42);
  --shadow-action-brand: none;
  --shadow-action-whatsapp: none;
}

@layer base {
  /* ── 1. Nav bar: flat acrylic blur ─────────────────────────────────────────
     Blur sits on a ::before, never on the header or capsule themselves:
     backdrop-filter on an ancestor would break the fixed backdrop and the
     mega-menu inside it. Hero images show through behind the glass. */
  :root:root:root:root:root:root:root:root .abh-site-header {
    background: transparent !important;
    -webkit-backdrop-filter: none !important;
    backdrop-filter: none !important;
    box-shadow: none !important;
  }

  /* Mobile / tablet: full-width flat acrylic bar. */
  :root:root:root:root:root:root:root:root .abh-site-header::before {
    content: "";
    position: absolute;
    inset: 0;
    z-index: -1;
    pointer-events: none;
    background: var(--nav-acrylic-tint);
    -webkit-backdrop-filter: blur(var(--nav-acrylic-blur)) saturate(125%);
    backdrop-filter: blur(var(--nav-acrylic-blur)) saturate(125%);
    box-shadow: none;
  }
  :root:root:root:root:root:root:root:root .abh-mobile-nav {
    background: var(--nav-acrylic-tint) !important;
    -webkit-backdrop-filter: blur(var(--nav-acrylic-blur)) saturate(125%) !important;
    backdrop-filter: blur(var(--nav-acrylic-blur)) saturate(125%) !important;
    box-shadow: none !important;
  }

  /* Desktop: a centred, slimmer capsule from the logo to the Get Quote button.
     The full-width bar is switched off; the capsule carries the glass instead. */
  @media (min-width: 1280px) {
    :root:root:root:root:root:root:root:root .abh-site-header::before {
      display: none;
    }
    :root:root:root:root:root:root:root:root .abh-nav-capsule {
      isolation: isolate;
      width: min(1080px, calc(100vw - 4rem)) !important;
      max-width: min(1080px, calc(100vw - 4rem)) !important;
      height: 52px;
      margin-inline: auto;
      padding-inline: 1.5rem;
      border-radius: 9999px;
    }
    :root:root:root:root:root:root:root:root .abh-nav-capsule::before {
      content: "";
      position: absolute;
      inset: 0;
      z-index: -1;
      pointer-events: none;
      border-radius: inherit;
      background: var(--nav-acrylic-tint);
      -webkit-backdrop-filter: blur(var(--nav-acrylic-blur)) saturate(125%);
      backdrop-filter: blur(var(--nav-acrylic-blur)) saturate(125%);
      box-shadow: none;
    }
  }

  /* ── 2. No glows, anywhere ───────────────────────────────────────────────── */
  :root:root:root:root:root:root:root:root :is(.abh-cta-pulse, .abh-inquire-glow-active, .abh-edge-glow) {
    animation: none !important;
  }

  /* ── 3. ONE hover language for everything clickable: the Chrome toolbar look ─
     This is how the back / forward / reload buttons behave in desktop Chrome.
     At rest: nothing but the text or icon (no border, no fill, no shadow).
     On hover / keyboard focus ONLY: a soft rounded highlight fades in behind
     it. Pressing darkens it. Disabled buttons never react.
     Applies to every button, role="button", capsule / pill link, and every
     plain text link outside the main nav: theme toggle, notification bell,
     scroll cues and arrows, back-to-hubs / tools, CV continue / back, +/-
     steppers, view PDF, send, download, price-list downloads, tools...
     Colour also shows on HOVER ONLY: brand buttons take their brand colour,
     hub buttons their hub colour, and the highlight is tinted to match.
     Left alone on purpose:
       - checkboxes, switches, radios (their border IS the control)
       - selected / active tabs, chips and toggles
       - cards, and image / video / photo-overlay buttons
       - the per-notice "Dismiss this update" links in the bell
       - the main nav links (they keep their own hover); the two home hero buttons (section 5)
     Order matters: later rules win. */
  :root:root:root:root:root:root:root:root :is(
    button, [role="button"],
    a.abh-site-cta, a.abh-site-cta-primary, a.abh-site-cta-secondary,
    a.abh-navbar-quote-cta, a.abh-service-request-cta, a.abh-btn-primary, a.abh-btn-cta,
    a.abh-line-cta, a.abh-wa-btn, a.abh-identity-btn, a.abh-mission-cta, a.abh-map-action,
    a.abh-pill-action, a[data-pill], a[class*="rounded-full"],
    a[class*="rounded"][class*="border"][class*="inline-flex"]
  ):not(:is(
    [role="checkbox"], [role="switch"], [role="radio"],
    [aria-pressed="true"], [aria-selected="true"],
    [data-state="active"], [data-state="on"], [data-state="checked"],
    .abh-card, [data-card], .abh-hub-card, .abh-service-card,
    [class*="aspect-"], :has(img), :has(video),
    [class*="bg-white/"], [class*="bg-black/"],
    [class*="underline-offset"],
    .gallery-case-frame, .gallery-case-cta, .gallery-case-menu-btn, .gallery-case-arrow,
    .abh-home-hero a.abh-site-cta
  )) {
    background: transparent !important;
    border-color: transparent !important;
    box-shadow: none !important;
    transition: background-color var(--chrome-ease), color var(--chrome-ease);
  }

  /* Former solid buttons stay readable on a transparent background. */
  :root:root:root:root:root:root:root:root :is(
    .abh-btn-primary, .abh-btn-cta, .abh-line-cta, .abh-identity-btn, .abh-mission-cta,
    .abh-map-action, .abh-pill-action, .abh-site-cta-primary, .abh-wa-btn,
    button[class*="text-white"], button[class*="text-primary-foreground"], button[class*="text-background"],
    a[class*="text-white"], a[class*="text-primary-foreground"], a[class*="text-background"]
  ):not(:is(
    [role="checkbox"], [role="switch"], [role="radio"],
    [aria-pressed="true"], [aria-selected="true"],
    [data-state="active"], [data-state="on"], [data-state="checked"],
    .abh-card, [data-card], .abh-hub-card, .abh-service-card,
    [class*="aspect-"], :has(img), :has(video),
    [class*="bg-white/"], [class*="bg-black/"],
    [class*="underline-offset"],
    .gallery-case-frame, .gallery-case-cta, .gallery-case-menu-btn, .gallery-case-arrow,
    .abh-home-hero a.abh-site-cta
  )) {
    color: var(--foreground) !important;
  }

  /* Get a Quote keeps its accent text (blue in light, orange in dark) at rest, as asked. */
  :root:root:root:root:root:root:root:root:root:root:root:root :is(.abh-navbar-quote-cta, .abh-service-request-cta) {
    color: var(--accent-quote) !important;
  }

  /* HOVER: buttons, pills, capsules. */
  :root:root:root:root:root:root:root:root :is(
    button, [role="button"],
    a.abh-site-cta, a.abh-site-cta-primary, a.abh-site-cta-secondary,
    a.abh-navbar-quote-cta, a.abh-service-request-cta, a.abh-btn-primary, a.abh-btn-cta,
    a.abh-line-cta, a.abh-wa-btn, a.abh-identity-btn, a.abh-mission-cta, a.abh-map-action,
    a.abh-pill-action, a[data-pill], a[class*="rounded-full"],
    a[class*="rounded"][class*="border"][class*="inline-flex"]
  ):not(:is(
    [role="checkbox"], [role="switch"], [role="radio"],
    [aria-pressed="true"], [aria-selected="true"],
    [data-state="active"], [data-state="on"], [data-state="checked"],
    .abh-card, [data-card], .abh-hub-card, .abh-service-card,
    [class*="aspect-"], :has(img), :has(video),
    [class*="bg-white/"], [class*="bg-black/"],
    [class*="underline-offset"],
    .gallery-case-frame, .gallery-case-cta, .gallery-case-menu-btn, .gallery-case-arrow,
    .abh-home-hero a.abh-site-cta
  )):not(:disabled):not([aria-disabled="true"]):is(:hover, :focus-visible) {
    background: color-mix(in srgb, currentColor 13%, transparent) !important;
    box-shadow: none !important;
    transform: none !important; /* the nav Quote button used to lift 2px */
  }
  :root:root:root:root:root:root:root:root :is(
    button, [role="button"],
    a.abh-site-cta, a.abh-site-cta-primary, a.abh-site-cta-secondary,
    a.abh-navbar-quote-cta, a.abh-service-request-cta, a.abh-btn-primary, a.abh-btn-cta,
    a.abh-line-cta, a.abh-wa-btn, a.abh-identity-btn, a.abh-mission-cta, a.abh-map-action,
    a.abh-pill-action, a[data-pill], a[class*="rounded-full"],
    a[class*="rounded"][class*="border"][class*="inline-flex"]
  ):not(:is(
    [role="checkbox"], [role="switch"], [role="radio"],
    [aria-pressed="true"], [aria-selected="true"],
    [data-state="active"], [data-state="on"], [data-state="checked"],
    .abh-card, [data-card], .abh-hub-card, .abh-service-card,
    [class*="aspect-"], :has(img), :has(video),
    [class*="bg-white/"], [class*="bg-black/"],
    [class*="underline-offset"],
    .gallery-case-frame, .gallery-case-cta, .gallery-case-menu-btn, .gallery-case-arrow,
    .abh-home-hero a.abh-site-cta
  )):not(:disabled):not([aria-disabled="true"]):active {
    background: color-mix(in srgb, currentColor 22%, transparent) !important;
  }

  /* HOVER: plain text links (not nav, not inline prose, not cards).
     The highlight is painted with side spread, so nothing shifts. */
  :root:root:root:root:root:root:root:root :is(
    a[href]:not(:is(
    .abh-site-header *, .abh-mobile-nav *,
    .abh-card, [data-card], .abh-hub-card, .abh-service-card,
    :has(img), :has(video), :has(h1, h2, h3, h4, h5, h6),
    p a, blockquote a, [class*="rounded"], [class*="underline"], .abh-link-underline,
    [aria-current]
  ))
  ):is(:hover, :focus-visible) {
    --chrome-fill: color-mix(in srgb, currentColor 11%, transparent);
    background: var(--chrome-fill) !important;
    border-radius: 0.5rem;
    box-shadow: -0.4rem 0 0 var(--chrome-fill), 0.4rem 0 0 var(--chrome-fill) !important;
    transition: background-color var(--chrome-ease), box-shadow var(--chrome-ease);
  }

  /* HOVER: muted icon / ghost buttons brighten to full foreground, like the toggle always did. */
  :root:root:root:root:root:root:root:root :is(button, [role="button"], a[class*="rounded-full"])[class*="text-muted-foreground"]:not([class*="hover:text-"]):not(:disabled):not([aria-disabled="true"]):hover {
    color: var(--foreground) !important;
  }

  /* HOVER: hub-scoped buttons turn their hub colour. */
  :root:root:root:root:root:root:root:root [data-hub] :is(
    button, [role="button"],
    a.abh-site-cta, a.abh-site-cta-primary, a.abh-site-cta-secondary,
    a.abh-navbar-quote-cta, a.abh-service-request-cta, a.abh-btn-primary, a.abh-btn-cta,
    a.abh-line-cta, a.abh-wa-btn, a.abh-identity-btn, a.abh-mission-cta, a.abh-map-action,
    a.abh-pill-action, a[data-pill], a[class*="rounded-full"],
    a[class*="rounded"][class*="border"][class*="inline-flex"]
  ):not(:is(
    [role="checkbox"], [role="switch"], [role="radio"],
    [aria-pressed="true"], [aria-selected="true"],
    [data-state="active"], [data-state="on"], [data-state="checked"],
    .abh-card, [data-card], .abh-hub-card, .abh-service-card,
    [class*="aspect-"], :has(img), :has(video),
    [class*="bg-white/"], [class*="bg-black/"],
    [class*="underline-offset"],
    .gallery-case-frame, .gallery-case-cta, .gallery-case-menu-btn, .gallery-case-arrow,
    .abh-home-hero a.abh-site-cta
  )):not(:is(.abh-wa-btn, .abh-navbar-quote-cta, .abh-service-request-cta, [href*="wa.me"], [href*="whatsapp.com"], [href*="facebook.com"], [href*="instagram.com"], [href*="linkedin.com"], [href*="youtube.com"], [href*="adobe.com"])):not(:disabled):not([aria-disabled="true"]):is(:hover, :focus-visible) {
    color: var(--hub-accent) !important;
  }

  /* HOVER: real brand colours (text / icon), only while hovered. */
  :root:root:root:root:root:root:root:root:root:root:root:root :is(.abh-wa-btn, a[href*="wa.me"], a[href*="whatsapp.com"], :is(a, button)[aria-label*="WhatsApp" i]):is(:hover, :focus-visible) {
    color: var(--accent-whatsapp) !important;
  }
  :root:root:root:root:root:root:root:root:root:root:root:root :is(a[href*="facebook.com"], a[href*="fb.com"], a[href*="fb.me"], :is(a, button)[aria-label*="Facebook" i]):is(:hover, :focus-visible) {
    color: var(--brand-facebook) !important;
  }
  :root:root:root:root:root:root:root:root:root:root:root:root :is(a[href*="instagram.com"], :is(a, button)[aria-label*="Instagram" i]):is(:hover, :focus-visible) {
    color: var(--brand-instagram) !important;
  }
  :root:root:root:root:root:root:root:root:root:root:root:root :is(a[href*="linkedin.com"], :is(a, button)[aria-label*="LinkedIn" i]):is(:hover, :focus-visible) {
    color: var(--brand-linkedin) !important;
  }
  :root:root:root:root:root:root:root:root:root:root:root:root :is(a[href*="youtube.com"], a[href*="youtu.be"], :is(a, button)[aria-label*="YouTube" i]):is(:hover, :focus-visible) {
    color: var(--brand-youtube) !important;
  }
  :root:root:root:root:root:root:root:root:root:root:root:root :is(a[href*="adobe.com"], :is(a, button)[aria-label*="Adobe" i]):is(:hover, :focus-visible) {
    color: var(--brand-adobe) !important;
  }

  /* HOVER: Get a Quote fills with its accent (blue in light, orange in dark). */
  :root:root:root:root:root:root:root:root:root:root:root:root:root:root:root:root :is(a.abh-navbar-quote-cta, a.abh-service-request-cta, button.abh-service-request-cta):not(:disabled):not([aria-disabled="true"]):is(:hover, :focus-visible) {
    background: var(--accent-quote) !important;
    color: var(--on-accent-quote) !important;
  }

  /* ── 3b. Nav: ONLY the sublinks get the hover highlight ────────────────────
     The main links (Home, Services, Tools...) are back to their own styling.
     The highlight uses each hub's colour and is painted with side spread, so
     it never shifts the layout. */
  :root:root:root:root:root:root:root:root .abh-navbar-submenu a.abh-link-underline:is(:hover, :focus-visible) {
    --sub-tint: var(--link-underline-color, currentColor);
    background: color-mix(in srgb, var(--sub-tint) 14%, transparent) !important;
    border-radius: 9999px;
    box-shadow: -8px 0 0 color-mix(in srgb, var(--sub-tint) 14%, transparent), 8px 0 0 color-mix(in srgb, var(--sub-tint) 14%, transparent) !important;
    color: var(--foreground) !important;
  }

  /* ── 4. Capsules that adapt to their content ───────────────────────────────
     A fixed height and a 9999px radius break the moment text wraps to two
     lines. Now: the designed height becomes a MIN height so the capsule grows
     with its text; the radius is a fixed 28px (a perfect pill for one line, a
     softer pill for two, a rounded rectangle for more), so corners never
     squash into an oval; wrapped text is balanced. Number badges (cart
     counts, "12", "99+") grow sideways instead of overflowing their circle. */
  :root:root:root:root:root:root:root:root :is(
    a[class*="rounded-full"], button[class*="rounded-full"], [data-pill],
    a.abh-site-cta, a.abh-navbar-quote-cta, a.abh-service-request-cta, a.abh-btn-primary, a.abh-btn-cta,
    a.abh-line-cta, a.abh-wa-btn, a.abh-identity-btn, a.abh-mission-cta, a.abh-map-action, a.abh-pill-action
  ):not([class*="size-"]) {
    border-radius: 1.75rem !important;
    text-wrap: balance;
  }
  :root:root:root:root:root:root:root:root :is(a, button)[class*="rounded-full"]:not(:is(
    [role="checkbox"], [role="switch"], [role="radio"],
    [aria-pressed="true"], [aria-selected="true"],
    [data-state="active"], [data-state="on"], [data-state="checked"],
    .abh-card, [data-card], .abh-hub-card, .abh-service-card,
    [class*="aspect-"], :has(img), :has(video),
    [class*="bg-white/"], [class*="bg-black/"],
    [class*="underline-offset"],
    .gallery-case-frame, .gallery-case-cta, .gallery-case-menu-btn, .gallery-case-arrow,
    .abh-home-hero a.abh-site-cta
  )) {
    padding-block: 0.5rem;
  }
  :root:root:root:root:root:root:root:root :is(a, button)[class*="rounded-full"][class~="h-7"]  { height: auto; min-height: 1.75rem; }
  :root:root:root:root:root:root:root:root :is(a, button)[class*="rounded-full"][class~="h-8"]  { height: auto; min-height: 2rem; }
  :root:root:root:root:root:root:root:root :is(a, button)[class*="rounded-full"][class~="h-9"]  { height: auto; min-height: 2.25rem; }
  :root:root:root:root:root:root:root:root :is(a, button)[class*="rounded-full"][class~="h-10"] { height: auto; min-height: 2.5rem; }
  :root:root:root:root:root:root:root:root :is(a, button)[class*="rounded-full"][class~="h-11"] { height: auto; min-height: 2.75rem; }
  :root:root:root:root:root:root:root:root :is(a, button)[class*="rounded-full"][class~="h-12"] { height: auto; min-height: 3rem; }
  :root:root:root:root:root:root:root:root :is(a, button)[class*="rounded-full"][class~="h-14"] { height: auto; min-height: 3.5rem; }

  :root:root:root:root:root:root:root:root :is(span, div)[class*="rounded-full"]:is([class~="size-4"], [class~="size-5"], [class~="size-6"], [class~="size-7"]):not(:has(> svg:only-child)) {
    width: auto !important;
    height: auto !important;
    min-width: 1.25rem;
    min-height: 1.25rem;
    padding-inline: 0.35rem;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    line-height: 1.1;
  }

  /* ── 4b. Hub cards: a calm hub-colour tint on hover (was a full colour flood) ─
     Text keeps its normal colour; the card gets a soft tint, its hub-colour
     border and the standard card lift. */
  :root:root:root:root:root:root:root:root .abh-hub-card {
    --hub-on: var(--foreground) !important;
  }
  :root:root:root:root:root:root:root:root .abh-hub-card:is(:hover, :focus-visible) {
    background: color-mix(in srgb, var(--hub-fill, var(--hub-accent)) 9%, var(--card)) !important;
    border-color: color-mix(in srgb, var(--hub-fill, var(--hub-accent)) 55%, var(--border)) !important;
    color: var(--foreground) !important;
    box-shadow: var(--shadow-card-lift) !important;
  }

  /* ── 4c. Bulk marks on the quote page: same colour as the service bulk pills ─
     Dark theme was a flat pale chip; it now matches the orange bulk pill
     (blue in light mode stays as it was). */
  :root:root:root:root:root:root:root:root.dark .abh-calc-bulk-label {
    background: var(--brand-orange) !important;
    color: var(--on-brand-orange, #fff) !important;
  }

  /* ── 5. The two home hero buttons: no border, pop-up shadow on hover only ──
     The secondary (Services) button keeps a quiet resting fill so it still
     reads as a button now that its outline is gone. */
  :root:root:root:root:root:root:root:root:root:root:root:root .abh-home-hero a.abh-site-cta {
    border-color: transparent !important;
    transition: background-color 180ms ease, color 180ms ease, box-shadow 260ms cubic-bezier(0.2, 0, 0, 1);
  }
  :root:root:root:root:root:root:root:root:root:root:root:root .abh-home-hero a.abh-site-cta-secondary:not(:hover):not(:focus-visible) {
    background: var(--chrome-rest) !important;
  }
  :root:root:root:root:root:root:root:root:root:root:root:root .abh-home-hero a.abh-site-cta:hover,
  :root:root:root:root:root:root:root:root:root:root:root:root .abh-home-hero a.abh-site-cta:focus-visible {
    box-shadow: var(--btn-hover-shadow) !important;
  }
}

@media (prefers-reduced-motion: reduce) {
  :root { --chrome-ease: 0ms; }
}
