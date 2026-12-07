// "Murmuration" name: thousands of tiny dots sit inside the shape of a word.
// - Move the cursor through them: they burst away and swoop around in flocks (a shared,
//   slowly changing flow field makes neighbours move together like birds), then drift home.
// - Hold + drag: they circle the pointer. Release: they stream back and re-form the word.

// dot radii in CSS px (small, medium, large)
const RADII = [1.05, 1.4, 1.8];
const STEP = 1000 / 60; // physics always runs at 60 steps/s; frames in between are interpolated

// one soft, anti-aliased dot image per size: drawImage is much cheaper than arc() x thousands
function makeDots(dpr, color) {
  return RADII.map((r) => {
    const rr = r * dpr;
    const c = document.createElement('canvas');
    c.width = c.height = Math.ceil(rr * 2 + 2);
    const g = c.getContext('2d');
    g.fillStyle = color;
    g.beginPath();
    g.arc(c.width / 2, c.height / 2, rr, 0, Math.PI * 2);
    g.fill();
    return c;
  });
}

// Blossom branch drawn in code (own drawing, not traced): sits bottom-right under the name.
// Colour-coded on an offscreen canvas: red = branch, green = petals, blue = flower centres.
const BRANCH_COLORS = ['#0a0a0a', '#121212', '#a8741f', '#c99538', '#4a2f0c'];
// index into BRANCH_COLORS → 0 name, 1 branch, 2/3 petals (two golds), 4 centres

function bez(p0, p1, p2, p3, t) {
  const u = 1 - t;
  return [
    u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
    u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
  ];
}

function sampleBranch(w, h, portrait, maxCount) {
  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const g = off.getContext('2d', { willReadFrequently: true });
  // the box the drawing lives in
  const bx = portrait ? w * 0.22 : w * 0.5;
  const by = portrait ? h * 0.7 : h * 0.62;
  const bw = w - bx;
  const bh = (portrait ? h * 0.99 : h * 0.985) - by;
  const P = (x, y) => [bx + x * bw, by + y * bh];
  const S = Math.min(bw / 1.5, bh) * 1.25; // scale for thickness / flower size

  // tapered limb along a cubic curve
  const limb = (a, b, c, d, r0, r1) => {
    g.fillStyle = 'rgb(255,0,0)';
    for (let i = 0; i <= 80; i++) {
      const t = i / 80;
      const [x, y] = bez(P(...a), P(...b), P(...c), P(...d), t);
      g.beginPath();
      g.arc(x, y, (r0 + (r1 - r0) * t) * S * 1.5, 0, Math.PI * 2);
      g.fill();
    }
  };
  // main branch: thin tip lower-left, thick end leaving the right edge
  limb([0.05, 0.9], [0.35, 0.72], [0.6, 0.62], [1.02, 0.3], 0.004, 0.028);
  limb([0.62, 0.58], [0.72, 0.42], [0.8, 0.25], [0.95, 0.12], 0.006, 0.012);
  limb([0.36, 0.72], [0.42, 0.62], [0.47, 0.52], [0.52, 0.47], 0.004, 0.008);
  limb([0.3, 0.75], [0.33, 0.82], [0.36, 0.86], [0.4, 0.9], 0.004, 0.007);
  limb([0.78, 0.5], [0.82, 0.6], [0.86, 0.66], [0.9, 0.7], 0.005, 0.009);

  const flower = (cx, cy, r, rot) => {
    const [x, y] = P(cx, cy);
    const R = r * S * 1.15;
    g.fillStyle = 'rgb(0,255,0)';
    for (let k = 0; k < 5; k++) {
      const a = rot + (k * Math.PI * 2) / 5;
      g.save();
      g.translate(x + Math.cos(a) * R * 0.55, y + Math.sin(a) * R * 0.55);
      g.rotate(a);
      g.beginPath();
      g.ellipse(0, 0, R * 0.55, R * 0.4, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
    g.fillStyle = 'rgb(0,0,255)';
    g.beginPath();
    g.arc(x, y, R * 0.2, 0, Math.PI * 2);
    g.fill();
  };
  const bud = (cx, cy, r, rot) => {
    const [x, y] = P(cx, cy);
    g.fillStyle = 'rgb(0,255,0)';
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.beginPath();
    g.ellipse(0, 0, r * S * 0.55, r * S * 0.36, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  };
  flower(0.52, 0.47, 0.1, 0.3);
  flower(0.66, 0.55, 0.115, 1.1);
  flower(0.54, 0.75, 0.1, 0.7);
  flower(0.74, 0.72, 0.095, 0.2);
  flower(0.86, 0.6, 0.105, 1.4);
  flower(0.84, 0.22, 0.1, 0.9);
  flower(0.96, 0.1, 0.11, 0.4);
  flower(0.97, 0.48, 0.09, 1.0);
  bud(0.4, 0.9, 0.06, 0.4);
  bud(0.3, 0.8, 0.055, -0.3);
  bud(0.44, 0.68, 0.06, -0.6);
  bud(0.9, 0.04, 0.055, -0.9);

  const data = g.getImageData(0, 0, w, h).data;
  const step = Math.max(2, Math.round(Math.sqrt((w * h) / 150000)));
  const pts = [];
  const x0 = Math.max(0, Math.floor(bx - 4)), y0 = Math.max(0, Math.floor(by - S * 0.2));
  for (let y = y0; y < h; y += step) {
    for (let x = x0; x < w; x += step) {
      const i = (y * w + x) * 4;
      if (data[i + 3] < 140) continue;
      const r = data[i], gg = data[i + 1], b = data[i + 2];
      const c = b > r && b > gg ? 4 : gg > r ? (Math.random() < 0.6 ? 3 : 2) : 1;
      // flowers a bit denser than the branch so they read as blossoms
      if (c === 1 && Math.random() < 0.05) continue;
      pts.push([x + (Math.random() - 0.5) * step, y + (Math.random() - 0.5) * step, c, (x - bx) / bw]);
    }
  }
  for (let i = pts.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [pts[i], pts[j]] = [pts[j], pts[i]];
  }
  return pts.slice(0, maxCount);
}

function samplePoints(w, h, lines, font, maxCount, widthFrac) {
  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const g = off.getContext('2d', { willReadFrequently: true });
  let size = 100;
  g.font = `${size}px ${font}`;
  const widest = Math.max(...lines.map((l) => g.measureText(l).width));
  const lineH = 0.95;
  size = Math.min((w * widthFrac * 100) / widest, (h * 0.6) / (lines.length * lineH));
  g.font = `${size}px ${font}`;
  g.fillStyle = '#000';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const blockH = size * lineH * lines.length;
  lines.forEach((l, i) => g.fillText(l, w / 2, h / 2 - blockH / 2 + size * lineH * (i + 0.5)));
  const data = g.getImageData(0, 0, w, h).data;
  const step = Math.max(2, Math.round(Math.sqrt((w * h) / 120000)));
  const pts = [];
  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      if (data[(y * w + x) * 4 + 3] > 140) pts.push([x + (Math.random() - 0.5) * step, y + (Math.random() - 0.5) * step]);
    }
  }
  for (let i = pts.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [pts[i], pts[j]] = [pts[j], pts[i]];
  }
  return pts.slice(0, maxCount);
}

export function createLetterSwarm(
  canvas,
  {
    word = 'K KARTHIK',
    color = '#0a0a0a',
    wordFont = 'Anton, Impact, sans-serif',
    branch = true,
  } = {},
) {
  const ctx = canvas.getContext('2d');
  let dpr = 1, W = 0, H = 0;
  let particles = [];
  // rx/ry = raw pointer; x/y = smoothed pointer that the dots actually feel
  const pointer = { rx: 0, ry: 0, x: -1e4, y: -1e4, vx: 0, vy: 0, inside: false, fresh: true };
  let dots = [];
  const attractor = { x: 0, y: 0, on: false };
  let raf, t = 0, running = true, acc = 0, lastT = 0;

  function build() {
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(2, Math.round(rect.width * dpr));
    H = Math.max(2, Math.round(rect.height * dpr));
    canvas.width = W;
    canvas.height = H;
    const portrait = rect.width / rect.height < 0.85;
    const lines = portrait ? word.split(' ').filter(Boolean) : [word];
    const max = portrait ? 2800 : 5400;
    const pts = samplePoints(W, H, lines, wordFont, max, portrait ? 0.8 : 0.66);
    const twig = branch ? sampleBranch(W, H, portrait, portrait ? 1800 : 3800) : [];
    const all = pts.map(([x, y]) => [x, y, 0, 0]).concat(twig);
    dots = BRANCH_COLORS.map((c, i) => makeDots(dpr, i === 0 ? color : c));
    const old = particles;
    particles = all.map(([hx, hy, c, along], i) => {
      const prev = old[i];
      return {
        x: prev ? prev.x : Math.random() * W,
        y: prev ? prev.y : Math.random() * H,
        ox: 0, // position at the previous physics step (for interpolation)
        oy: 0,
        vx: 0,
        vy: 0,
        hx,
        hy,
        bx: hx, // rest position (hx/hy sway around it in the breeze)
        by: hy,
        c,
        sw: c ? (2 + along * 9) * dpr : 0, // branch tip near the root barely moves, outer flowers sway more
        s: Math.random() < 0.5 ? 0 : Math.random() < 0.75 ? 1 : 2,
        a: (i / pts.length) * Math.PI * 2,
        rj: 0.7 + Math.random() * 0.6,
        k: 0.0025 + Math.random() * 0.004, // weak spring: letters drift home slowly
        ex: prev ? prev.ex : 1, // excitement: 1 = flying with the flock, 0 = resting
      };
    });
    for (const p of particles) {
      p.ox = p.x;
      p.oy = p.y;
    }
  }

  // Smooth flow field shared by all dots → nearby dots fly in the same direction.
  function flow(x, y) {
    const sx = x / W, sy = y / H;
    const a =
      Math.sin(sx * 3.1 + t * 0.35) * 1.7 +
      Math.cos(sy * 3.7 - t * 0.28) * 1.7 +
      Math.sin((sx + sy) * 2.3 + t * 0.21) * 1.2;
    return a;
  }

  function update() {
    t += 1 / 60;
    // ease the felt pointer toward the real one: removes jitter from uneven mouse events
    if (pointer.inside) {
      const nx = pointer.fresh ? pointer.rx : pointer.x + (pointer.rx - pointer.x) * 0.45;
      const ny = pointer.fresh ? pointer.ry : pointer.y + (pointer.ry - pointer.y) * 0.45;
      pointer.vx = pointer.fresh ? 0 : nx - pointer.x;
      pointer.vy = pointer.fresh ? 0 : ny - pointer.y;
      pointer.x = nx;
      pointer.y = ny;
      pointer.fresh = false;
      if (attractor.on) {
        attractor.x += (pointer.rx - attractor.x) * 0.2;
        attractor.y += (pointer.ry - attractor.y) * 0.2;
      }
    }
    const R = Math.min(W, H) * 0.2;
    const disturb = 110 * dpr;
    const pSpeed = Math.min(60 * dpr, Math.hypot(pointer.vx, pointer.vy));
    const gust = Math.sin(t * 0.6) * 0.6 + Math.sin(t * 1.7) * 0.4;
    for (const p of particles) {
      p.ox = p.x;
      p.oy = p.y;
      if (p.sw) {
        const ph = t * 1.1 + p.by * 0.004;
        p.hx = p.bx + (gust + Math.sin(ph) * 0.4) * p.sw;
        p.hy = p.by + Math.cos(ph * 0.8) * p.sw * 0.35;
      }
      if (attractor.on) {
        const a = p.a + t * 0.9;
        const r = R * p.rj;
        const tx = attractor.x + Math.cos(a) * r;
        const ty = attractor.y + Math.sin(a) * r;
        p.vx += (tx - p.x) * 0.012 - Math.sin(a) * 0.4 * dpr;
        p.vy += (ty - p.y) * 0.012 + Math.cos(a) * 0.4 * dpr;
        p.ex = 1;
        p.vx *= 0.88;
        p.vy *= 0.88;
      } else {
        // cursor passing through scatters letters and wakes them up
        if (pointer.inside) {
          const dx = p.x - pointer.x, dy = p.y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < disturb * disturb) {
            const d = Math.sqrt(d2) || 1;
            const f = (1 - d / disturb) * (1.2 + pSpeed * 0.12);
            p.vx += (dx / d) * f + pointer.vx * 0.08 * (1 - d / disturb);
            p.vy += (dy / d) * f + pointer.vy * 0.08 * (1 - d / disturb);
            p.ex = Math.min(1, p.ex + 0.25 + pSpeed * 0.01);
          }
        }
        // flocking: excited letters follow the shared flow
        if (p.ex > 0.01) {
          const ang = flow(p.x, p.y);
          const sp = 0.55 * dpr * p.ex;
          p.vx += Math.cos(ang) * sp;
          p.vy += Math.sin(ang) * sp;
        }
        // home spring grows as the excitement fades
        const k = p.k * (1 - p.ex * 0.85);
        p.vx += (p.hx - p.x) * k;
        p.vy += (p.hy - p.y) * k;
        const damp = 0.9 + p.ex * 0.05;
        p.vx *= damp;
        p.vy *= damp;
        p.ex *= 0.985;
      }
      p.x += p.vx;
      p.y += p.vy;
    }
  }

  function draw(alpha) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);
    for (const p of particles) {
      const img = dots[p.c][p.s];
      const x = p.ox + (p.x - p.ox) * alpha;
      const y = p.oy + (p.y - p.oy) * alpha;
      ctx.drawImage(img, x - img.width / 2, y - img.height / 2);
    }
  }

  function frame(now) {
    if (!lastT) lastT = now;
    acc += Math.min(now - lastT, 100); // after a tab switch, don't fast-forward seconds of physics
    lastT = now;
    let steps = 0;
    while (acc >= STEP && steps < 4) {
      update();
      acc -= STEP;
      steps++;
    }
    if (steps === 4) acc = 0;
    draw(acc / STEP);
    if (running) raf = requestAnimationFrame(frame);
  }

  build();
  raf = requestAnimationFrame(frame);

  return {
    // all coordinates in CSS pixels relative to the canvas
    pointerMove(x, y) {
      pointer.rx = x * dpr;
      pointer.ry = y * dpr;
      if (!pointer.inside) pointer.fresh = true;
      pointer.inside = true;
    },
    pointerLeave() {
      pointer.inside = false;
      pointer.vx = pointer.vy = 0;
    },
    hold(x, y) {
      pointer.rx = x * dpr;
      pointer.ry = y * dpr;
      attractor.x = x * dpr;
      attractor.y = y * dpr;
      attractor.on = true;
    },
    release() {
      attractor.on = false;
    },
    resize: build,
    pause() {
      running = false;
      cancelAnimationFrame(raf);
    },
    resume() {
      if (running) return;
      running = true;
      lastT = 0;
      raf = requestAnimationFrame(frame);
    },
    destroy() {
      running = false;
      cancelAnimationFrame(raf);
    },
  };
}
