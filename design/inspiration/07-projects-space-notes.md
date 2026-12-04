# Ref 03 — "Project space": fly through floating project images (PROJECTS section)

Source: sztanki.com/work/ (portfolio of Attila Sztankovics). **Inspiration only.**
User wants this idea for **our Projects / project review section**.

Files:
- `07-projects-space-about.webp`: one project in focus, others blurred far behind
- `08-projects-space-work-far.webp`: several projects floating at different depths
- `09-projects-space-work-focused.webp`: camera closer; focused project large, with a
  label button ("SBS BAITS") under it

Checked live on 2026-12-04 (desktop).

## How it behaves
- A 3D space: project images float at different depths (z) and positions, like cards in a
  galaxy. Far ones are small, faded and blurred (depth of field); the nearest is sharp.
- **Scroll = fly forward.** Each scroll moves the camera deeper; the current project grows
  and gets sharp, passes the camera, then the next one comes into focus.
- **Mouse move = slight parallax** (camera tilts toward the cursor). Dragging also nudges it.
- Each project has a small outlined label/button with the project name (angled-corner
  "HUD" frame). Click → opens the project.
- Background: grid lines, star dust/particles, faint HUD bits (circular badge, text
  blocks) floating at depth; soft glow around images.
- Loader: circular HUD ring with % counter in the middle.
- Nav: angled-corner box at top-left: HOME | ABOUT | WORK | CONTACT (condensed caps).

## Our version (adapt to our theme)
- Theirs is **deep navy blue**. Ours stays **black & white**: black space, white/gray
  grid lines and star dust, project images shown in **grayscale until focused/hovered**,
  then they reveal colour (matches the "touch → changes → returns" pattern).
  **✅ DECIDED 2026-12-04: fully black & white, no blue/red glow here.** The fluid colours
  stay exclusive to the hero click effect; the only colour in this section comes from the
  project images themselves when focused/hovered. Labels: white outline.
- Project label: name + year + tech, small mono text in an outlined frame.
- Mobile: swipe/scroll still flies forward; fewer floating items for performance.
- Fallback (`prefers-reduced-motion` or no WebGL): simple vertical list of projects.

## Build notes (for later)
- Three.js scene: textured planes for each project at staggered z; camera z tied to scroll
  (smoothed with lerp / GSAP ScrollTrigger). Blur by distance via shader or post-process DoF.
- Particles: Points with small size attenuation; grid via LineSegments with dashed material.
- Raycast for hover/click on planes; HTML labels positioned with CSS2DRenderer.
