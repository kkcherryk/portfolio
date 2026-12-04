# Ref 01 — Hero section with click-to-color fluid effect

Source: adrienquechon.com (mobile screenshots). **Inspiration only.** We take the
*ideas* (layout feel, effect), not the copy, name, or exact look; the final design
uses the user's own content and details.

Files:
- `01-hero-mobile-idle.png`: resting state (pure monochrome)
- `02-hero-mobile-click-fluid.png`: right after a tap/click (color fluid blooms)

## What the user wants from this
**The interaction:** the page is black & white at rest. When the user clicks/taps (or
drags), a fluid/ink-like color effect spreads from that point (dark ink with
blue / orange / gold edges). It then **fades out on its own and the page returns to its
original monochrome look**.

## ✅ Fluid colours — DECIDED by user (2026-12-04)
Reference: `06-hero-fluid-red-colour-ref.webp`
- **Dark ink core**: near-black (#050507 to #111)
- **Blue edges**: deep royal blue (~#1e2a8c to #2f4bd6)
- **Red instead of orange**: deep crimson body (~#7a0014 / #b0102a) with bright hot
  red-pink highlights on the edges (~#ff3b5c / #ff6b7d)
- **No gold.** User decided 2026-12-04 to drop it. Only ink + blue + red.
- Look: glossy, silky ink with streaky "brushed" texture, edges glow brightest, and
  the colour fades back to the gray monochrome page.

## Visual notes (from the screenshots)
- Background: soft radial gray gradient (lighter center, darker edges), no pure flat color.
- Big headline: thin, tall **serif display font**, all caps, white, very large, tight
  line-height, lines staggered (e.g. first line indented right).
  - One letter has a decorative swash/calligraphic overlay (an ornament on the "W").
- Secondary text: **monospace**, uppercase, white, small, letter-spaced.
- Top bar: thin loading/progress bar with a % below (left), toggle switch (center),
  outlined "CONTACT" button (right).
- Name row: small solid white square + bold mono name (left); role text (right).
- Info lines: location + live local time with a dot, availability "(FREE)LANCE".
- Corner bracket marks `⌞ ⌟` framing the hero area.
- Bottom: short tagline (left), external links with ↗ arrows (right).
- Fluid sits *behind* the text, so text stays readable on top.

## Checked live (desktop, 2026-12-04)
- Desktop layout: headline on 2 lines ("CREATIVE" / "WEB DEVELOPER"), info row in one
  line under it (freelance · location+time · name · role), LinkedIn/Awwwards links top right
  next to CONTACT, scroll-down arrow button bottom left, music + "hidden message" icon
  buttons bottom right.
- Loader with binary-number flicker ("1100 101 0") and a % counter before the page shows.
- After dragging, the fluid darkened the whole background to near-black, then faded back.
- Other sections: About (big mixed-type paragraph), a playful "CONFIDENTIAL / DO_NOT_OPEN"
  folder easter egg, "LET'S TALK", technologies list, Selected Work list (project / year /
  awards / SEE LIVE).
- Their stack: Nuxt, GSAP, Three.js, WebGL/GLSL.

## Build notes (for later)
- Fluid effect: WebGL fluid simulation (Navier–Stokes style, splat on pointer
  down/move), colors injected on click, dissipation tuned so it fades back to gray in
  a few seconds. Falls back to static gradient if WebGL is off or
  `prefers-reduced-motion` is set.
- Must work on touch (mobile) and mouse.
