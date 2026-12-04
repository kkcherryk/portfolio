# Site plan — locked decisions (2026-12-04)

Fonts/colours can be changed later; everything else here is agreed with the user.

## Section order ✅
Loader → Hero → About → Projects → Skills → Experience → Contact → Footer
(Projects open their own detail pages.)

## Global
- Theme: black & white. Colour appears ONLY in: hero fluid (ink + blue + crimson, no gold)
  and project images when focused.
- **Cursor: small dot** (user). Grows slightly over links/buttons; hidden on touch devices.
- **Loader: ring style** (user). White thin HUD ring drawing itself around a % counter in
  the centre (mono font), black background; on 100% the ring expands/fades into the hero.
- **Menu (Claude's pick):** minimal fixed top bar as in ref 01: left = "KK" mark + scroll
  progress line, right = links (About · Projects · Skills · Contact) + outlined CONTACT
  button. Mobile: links fold into a "MENU" button that opens a full-screen black overlay.
- **Fonts (Claude's pick, user may change later):**
  - Display serif (big headlines): **Instrument Serif**
  - Mono (labels, small text, UI): **IBM Plex Mono**
  - Heavy condensed (name / poster style): **Anton** (matches the portrait poster)

## Hero ✅
- User is the lead → **letter swarm = "K KARTHIK"** made of tiny letters, centred.
- Behind it: monochrome gradient + **fluid effect** on tap/click.
- Interaction split: **tap/click** → colour fluid splash that fades back to gray;
  **hold + drag** → letters leave the name and circle the finger; release → name re-forms.
- Around it (mono, small): role "AI ENGINEER · AGENTIC AI", "CURRENTLY IN BENGALURU,
  INDIA · live IST clock", status "OPEN TO WORK", corner brackets, social links bottom right,
  tagline bottom left.

## About (Claude's pick)
- **Portrait poster goes here**, left side, big, B&W (fits the "film credit" feel).
- Right: big mixed-type paragraph (serif + mono) from career objective, then small facts
  (CMRIT · AI & DS · 2027, languages, hobbies). Text reveals word-by-word on scroll.
- User may still send an About reference; if so, it replaces this.

## Projects ✅
- 3D fly-through (ref 03), fully B&W, images grayscale → colour on focus.
- **Click → separate project page** showing: what it is, **how it works** (flow/architecture,
  screenshots or demo video), tech stack, results, links, and **team: lead names + emails**.

## Skills (Claude's pick)
- Infinite **scrolling strips** (marquee), one row per category, alternating directions,
  big serif + mono mix; hover pauses a row and highlights a skill.

## Experience ✅ (user edited 2026-12-04)
- Timeline that draws on scroll, **work experience only**: CSIR 4PI internship.
- **No education** (no CMRIT / PU / school) on the site.
- **No certifications or achievements** on the site (user decided 2026-12-04).

## Contact ✅ (user edited 2026-12-04)
- Big "LET'S TALK" in serif; click-to-copy email; links: **GitHub + LinkedIn only**.
- **No LeetCode. No resume download. No form.**

## Tech & launch ✅ (2026-12-04)
- Stack: React + Vite + Three.js + GSAP.
- **Hosting: Firebase Hosting** (user's choice; they already use it, e.g. profiloe.web.app).
- **Code goes to GitHub account `kkcherryk` ONLY** (not karthik23ad). If Claude can't push,
  the user signs in and pushes.
- About section with the portrait poster: confirmed by user.

## Footer
- Small mono: © 2026 K Karthik · local time · "back to top".
