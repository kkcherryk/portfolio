# Assets — the user's own files (use these on the site)

Unlike `inspiration/` (other people's sites, reference only), everything here belongs to
the user and goes into the real portfolio.

## karthik-portrait-poster.jpg
- The user's photo + name poster (957×1148).
- Black & white portrait: dark background, glasses, dark tee, side-lit, moody.
- Big **"K KARTHIK"** in heavy condensed sans (Anton / Oswald-like), mid-gray, all caps,
  overlapping the lower body.
- Small line under it: "Réal. K Karthik" (left) · "7TH DEC 2026" (right), same font, gray.
  "Réal." = French for "directed by", like a film poster credit.
- Placement: **About section** (confirmed).
- **TODO when building (user request 2026-12-04):**
  1. **Remove the date "7TH DEC 2026"** from the poster.
  2. **Re-set the poster text in the site fonts**: "K KARTHIK" in Anton, the
     "Réal. K Karthik" credit line in IBM Plex Mono. Best way: erase the baked-in text from
     the image and put the text back as real HTML on top, so it uses the site fonts, stays
     sharp, and can animate. The date area is plain black (easy). The name sits over the
     shirt, so it needs a careful clean-up (or the original photo without text, if the user has it).
- Note: the name text is baked into the image. If we need the name animated (e.g. the
  letter-swarm effect), we'll want a version of the photo **without** the text.
