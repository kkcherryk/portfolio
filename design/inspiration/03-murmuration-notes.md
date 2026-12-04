# Ref 02 — "Murmuration" letter swarm (touch → circle, release → word)

Source: studioblunt.com/lab#murmuration (Studio Blunt Lab experiment, 2024).
**Inspiration only.** We use the idea, not their code or branding.

Files:
- `03-murmuration-idle.png`: resting state; the word is drawn out of many tiny letters
- `04-murmuration-touch-circle.png`: while holding/dragging, the letters swarm into a ring

- `05-murmuration-desktop-reforming.png`: desktop view, letters mid-way flying back
  into the word after release (loose letters still trailing below-left)

**User confirmed 2026-12-04: this exact effect is the feature they want.**

Checked live on 2026-12-04. Their description: thousands of points flock around a word;
you can type your own word; "Hold, then drag to chase the letters."

## Behaviour the user wants
1. **Idle:** a big word (e.g. the user's name) is formed by hundreds or thousands of
   small letters, which are the word's own letters scattered (B, L, U, N, T…), jittering slightly.
2. **Touch / hold + drag:** the letters leave the word and flock into a **circle**
   around the finger/cursor, following it like a flock of birds (a murmuration).
3. **Release:** the letters fly back and re-form the word. This is the same
   "goes back to the original" idea as the hero fluid (ref 01).

## Visual notes
- Off-white / light gray background, black small sans-serif letters (fits B&W theme).
- Live in the page: monochrome, no colour.
- Small caption card at the bottom: title + hint ("Hold, then drag to…") with a `+` to expand.
- The idle word looks "noisy/hand-drawn" because letters overlap at different sizes and rotations.

- Desktop: the word sits centered with lots of empty space around it; header text is
  small and quiet so the effect is the focus.
- The return is not instant: letters stream back in a loose cloud, denser near the
  word, and settle over ~1–2 s. Keep that "flock settling" feel.

## Build notes (for later)
- Sample the target word: draw it to an offscreen canvas, read pixel positions, pick
  N points inside the glyphs → each point = a tiny letter particle with a "home" position.
- Particles: spring force toward home + small noise. While the pointer is held, the target
  becomes a point on a ring (radius ~120–180px) around the pointer, plus flocking
  (separation/alignment) for the bird-like motion.
- Render with Canvas 2D (`fillText` per particle) or WebGL/instancing if count > ~2k.
- Touch + mouse via Pointer Events; `touch-action: none` on the canvas so the page doesn't scroll while dragging.
- Respect `prefers-reduced-motion` (show static word).
- Possible place in our site: hero name, a section divider, or the footer/contact word.
