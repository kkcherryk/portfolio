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
// Parts are colour-coded on an offscreen canvas, then each sampled dot gets a real colour:
// red = bark (orange = lit side), green = petals (dark green = petal edges), blue = stamens,
// magenta = bud sepals. Petal dots are shaded by distance from their flower's centre.
const BRANCH_COLORS = [
  '#0a0a0a', // 0 name
  '#16120f', // 1 bark, shadow
  '#5b4a39', // 2 bark, lit side
  '#cc9a3c', // 3 petal, outer (light gold)
  '#b07a22', // 4 petal, middle
  '#7d4f0f', // 5 petal, inner / edges (deep amber)
  '#3a2007', // 6 stamens
  '#4a3a1b', // 7 bud sepals
];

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
  const bx = portrait ? w * 0.18 : w * 0.48;
  const by = portrait ? h * 0.7 : h * 0.62;
  const bw = w - bx;
  const bh = (portrait ? h * 0.99 : h * 0.985) - by;
  const P = (x, y) => [bx + x * bw, by + y * bh];
  const S = Math.min(bw / 1.5, bh) * 1.25; // scale for thickness / flower size
  const barkPts = [];

  // knotted, slightly wavy limb along a cubic curve; lit (upper) side drawn as a thin highlight
  const limb = (a, b, c, d, r0, r1, keep = true) => {
    const A = P(...a), B = P(...b), C = P(...c), D = P(...d);
    for (let pass = 0; pass < 2; pass++) {
      g.fillStyle = pass ? 'rgb(255,140,0)' : 'rgb(255,0,0)';
      for (let i = 0; i <= 140; i++) {
        const t = i / 140;
        const [x, y] = bez(A, B, C, D, t);
        const knot = 1 + 0.35 * Math.exp(-((t - 0.33) ** 2) / 0.002) + 0.25 * Math.exp(-((t - 0.71) ** 2) / 0.0015);
        const wob = Math.sin(t * 23 + a[0] * 9) * 0.0025 * S;
        const r = (r0 + (r1 - r0) * t) * S * 1.5 * knot;
        g.beginPath();
        if (pass) g.arc(x + wob * 0.5, y - r * 0.45, r * 0.38, 0, Math.PI * 2);
        else g.arc(x + wob, y + wob, r, 0, Math.PI * 2);
        g.fill();
        if (!pass && keep && i % 4 === 0) barkPts.push([x, y]);
      }
    }
  };

  // one cherry-blossom petal pointing along +x: rounded, with the notch at the tip
  const petal = (L, Wd) => {
    g.beginPath();
    g.moveTo(0, 0);
    g.bezierCurveTo(L * 0.18, -Wd * 0.62, L * 0.78, -Wd * 0.78, L * 0.99, -Wd * 0.2);
    g.lineTo(L * 0.85, 0);
    g.lineTo(L * 0.99, Wd * 0.2);
    g.bezierCurveTo(L * 0.78, Wd * 0.78, L * 0.18, Wd * 0.62, 0, 0);
    g.closePath();
  };

  const centres = []; // [x, y, R] for shading
  const flower = (cx, cy, r, rot, tilt) => {
    const [x, y] = P(cx, cy);
    const R = r * S * 1.15;
    centres.push([x, y, R]);
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.scale(1, tilt); // tilt < 1 = flower seen from the side
    for (let k = 0; k < 5; k++) {
      g.save();
      g.rotate((k * Math.PI * 2) / 5 + Math.sin(k * 2.3 + cx * 7) * 0.08);
      petal(R * (0.94 + 0.12 * Math.sin(k * 1.7 + cy * 5)), R * 0.9);
      g.fillStyle = 'rgb(0,255,0)';
      g.fill();
      g.lineWidth = Math.max(1.2, R * 0.035);
      g.strokeStyle = 'rgb(0,110,0)';
      g.stroke();
      g.restore();
    }
    // stamens: thin filaments with dotted anthers, plus a small dark heart
    g.strokeStyle = 'rgb(0,0,255)';
    g.fillStyle = 'rgb(0,0,255)';
    g.lineWidth = Math.max(1, R * 0.025);
    for (let k = 0; k < 16; k++) {
      const a = k * 0.393 + cx * 3;
      const len = R * (0.32 + 0.14 * ((k * 7) % 5) / 4);
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(Math.cos(a) * len, Math.sin(a) * len);
      g.stroke();
      g.beginPath();
      g.arc(Math.cos(a) * len, Math.sin(a) * len, Math.max(1.4, R * 0.045), 0, Math.PI * 2);
      g.fill();
    }
    g.beginPath();
    g.arc(0, 0, R * 0.1, 0, Math.PI * 2);
    g.fill();
    g.restore();
  };

  const bud = (cx, cy, r, rot) => {
    const [x, y] = P(cx, cy);
    const R = r * S;
    centres.push([x, y, R * 0.9]);
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.fillStyle = 'rgb(0,255,0)';
    g.beginPath();
    g.ellipse(R * 0.15, 0, R * 0.62, R * 0.45, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = 'rgb(255,0,255)'; // sepals cupping the bud
    g.beginPath();
    g.moveTo(-R * 0.75, 0);
    g.quadraticCurveTo(-R * 0.2, -R * 0.62, R * 0.15, -R * 0.3);
    g.lineTo(-R * 0.1, 0);
    g.lineTo(R * 0.15, R * 0.3);
    g.quadraticCurveTo(-R * 0.2, R * 0.62, -R * 0.75, 0);
    g.fill();
    g.restore();
  };

  // bark first, flowers on top
  limb([0.0, 0.92], [0.3, 0.84], [0.56, 0.62], [1.03, 0.32], 0.003, 0.03);
  limb([0.16, 0.92], [0.28, 0.9], [0.4, 0.84], [0.54, 0.73], 0.003, 0.008);
  limb([0.7, 0.5], [0.78, 0.35], [0.86, 0.2], [0.97, 0.06], 0.009, 0.004);

  const F = [
    [0.5, 0.5, 0.095, 0.2, 0.95],
    [0.63, 0.47, 0.11, -0.3, 1],
    [0.56, 0.77, 0.1, 0.6, 0.9],
    [0.71, 0.73, 0.09, 0.1, 0.7],
    [0.81, 0.61, 0.1, 1.2, 0.55],
    [0.84, 0.25, 0.1, 0.5, 0.8],
    [0.95, 0.11, 0.11, 0.3, 1],
    [0.97, 0.52, 0.09, 0.9, 0.85],
  ];
  const Bd = [
    [0.42, 0.73, 0.05, -0.5],
    [0.34, 0.86, 0.045, -0.2],
    [0.45, 0.9, 0.045, 0.6],
    [0.89, 0.01, 0.045, -1.2],
  ];
  // short stems from the nearest bark point to each flower / bud
  for (const [cx, cy] of [...F, ...Bd]) {
    const [x, y] = P(cx, cy);
    let best = barkPts[0], bd = Infinity;
    for (const q of barkPts) {
      const d = (q[0] - x) ** 2 + (q[1] - y) ** 2;
      if (d < bd) [bd, best] = [d, q];
    }
    const to = (q) => [(q[0] - bx) / bw, (q[1] - by) / bh];
    const s0 = to(best), s1 = [cx, cy];
    const mid = [(s0[0] + s1[0]) / 2 + 0.01, (s0[1] + s1[1]) / 2];
    limb(s0, mid, mid, s1, 0.004, 0.0025, false);
  }
  F.forEach((f) => flower(...f));
  Bd.forEach((b) => bud(...b));

  const data = g.getImageData(0, 0, w, h).data;
  const step = Math.max(2, Math.round(Math.sqrt((w * h) / 190000)));
  const must = [], petals = [];
  const x0 = Math.max(0, Math.floor(bx - 6)), y0 = Math.max(0, Math.floor(by - S * 0.25));
  for (let y = y0; y < h; y += step) {
    for (let x = x0; x < w; x += step) {
      const i = (y * w + x) * 4;
      if (data[i + 3] < 130) continue;
      const r = data[i], gg = data[i + 1], b = data[i + 2];
      let c;
      if (r > 150 && b > 150) c = 7;
      else if (r > 150) c = gg > 70 ? 2 : 1;
      else if (b > 150) c = 6;
      else if (gg > 190) {
        // shade by distance to the nearest flower centre: deep amber inside, light gold at the rim
        let q = 1;
        for (const [fx, fy, R] of centres) q = Math.min(q, Math.hypot(x - fx, y - fy) / R);
        q += (Math.random() - 0.5) * 0.25;
        c = q < 0.34 ? 5 : q < 0.66 ? 4 : 3;
      } else c = 5; // petal edges
      const p = [x + (Math.random() - 0.5) * step, y + (Math.random() - 0.5) * step, c, (x - bx) / bw];
      (c >= 3 && c <= 4 ? petals : must).push(p);
    }
  }
  // keep every bark / stamen / edge dot (they carry the detail), thin only the petal fill
  for (let i = petals.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [petals[i], petals[j]] = [petals[j], petals[i]];
  }
  const pts = must.concat(petals.slice(0, Math.max(0, maxCount - must.length)));
  for (let i = pts.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [pts[i], pts[j]] = [pts[j], pts[i]];
  }
  return pts;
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

// GPU renderer: every dot is one point sprite, all drawn in a single call.
// ~10x cheaper than thousands of drawImage calls per frame. Returns null if WebGL is missing.
function hexRGB(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function createGLDots(canvas, colors) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
  if (!gl) return null;
  const vs = `
    attribute vec2 a_pos; attribute float a_r; attribute float a_c;
    uniform vec2 u_res; uniform vec3 u_cols[8];
    varying vec3 v_col; varying float v_r;
    void main() {
      vec2 c = a_pos / u_res * 2.0 - 1.0;
      gl_Position = vec4(c.x, -c.y, 0.0, 1.0);
      gl_PointSize = a_r * 2.0 + 2.0;
      v_r = a_r;
      v_col = u_cols[int(a_c)];
    }`;
  const fs = `
    precision mediump float;
    varying vec3 v_col; varying float v_r;
    void main() {
      float d = length(gl_PointCoord - 0.5) * (v_r * 2.0 + 2.0);
      float a = clamp(v_r - d + 0.5, 0.0, 1.0);
      if (a <= 0.0) discard;
      gl_FragColor = vec4(v_col * a, a);
    }`;
  const sh = (type, src) => {
    const o = gl.createShader(type);
    gl.shaderSource(o, src);
    gl.compileShader(o);
    return gl.getShaderParameter(o, gl.COMPILE_STATUS) ? o : null;
  };
  const v = sh(gl.VERTEX_SHADER, vs), f = sh(gl.FRAGMENT_SHADER, fs);
  if (!v || !f) return null;
  const prog = gl.createProgram();
  gl.attachShader(prog, v);
  gl.attachShader(prog, f);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  const loc = (n) => gl.getAttribLocation(prog, n);
  const posBuf = gl.createBuffer(), rBuf = gl.createBuffer(), cBuf = gl.createBuffer();
  const uRes = gl.getUniformLocation(prog, 'u_res');
  const flat = [];
  for (let i = 0; i < 8; i++) flat.push(...hexRGB(colors[Math.min(i, colors.length - 1)]));
  gl.uniform3fv(gl.getUniformLocation(prog, 'u_cols'), new Float32Array(flat));
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);
  const bind = (buf, name, size) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    const l = loc(name);
    gl.enableVertexAttribArray(l);
    gl.vertexAttribPointer(l, size, gl.FLOAT, false, 0, 0);
  };
  let pos = new Float32Array(0), n = 0;
  return {
    setup(particles, radii, W, H) {
      n = particles.length;
      pos = new Float32Array(n * 2);
      const r = new Float32Array(n), c = new Float32Array(n);
      particles.forEach((p, i) => {
        r[i] = radii[p.s];
        c[i] = p.c;
      });
      bind(rBuf, 'a_r', 1);
      gl.bufferData(gl.ARRAY_BUFFER, r, gl.STATIC_DRAW);
      bind(cBuf, 'a_c', 1);
      gl.bufferData(gl.ARRAY_BUFFER, c, gl.STATIC_DRAW);
      bind(posBuf, 'a_pos', 2);
      gl.bufferData(gl.ARRAY_BUFFER, pos.byteLength, gl.DYNAMIC_DRAW);
      gl.viewport(0, 0, W, H);
      gl.uniform2f(uRes, W, H);
    },
    draw(particles, alpha) {
      for (let i = 0, j = 0; i < n; i++, j += 2) {
        const p = particles[i];
        pos[j] = p.ox + (p.x - p.ox) * alpha;
        pos[j + 1] = p.oy + (p.y - p.oy) * alpha;
      }
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos);
      gl.drawArrays(gl.POINTS, 0, n);
    },
  };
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
  const glDots = createGLDots(canvas, [color, ...BRANCH_COLORS.slice(1)]);
  const ctx = glDots ? null : canvas.getContext('2d');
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
    const twig = branch ? sampleBranch(W, H, portrait, portrait ? 2600 : 6200) : [];
    const all = pts.map(([x, y]) => [x, y, 0, 0]).concat(twig);
    if (!glDots) dots = BRANCH_COLORS.map((c, i) => makeDots(dpr, i === 0 ? color : c));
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
        pc: Math.cos(hy * 0.004), // breeze phase, precomputed
        ps: Math.sin(hy * 0.004),
        qc: Math.cos(hy * 0.0032),
        qs: Math.sin(hy * 0.0032),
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
    glDots?.setup(particles, RADII.map((r) => r * dpr), W, H);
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
    const sA = Math.sin(t * 1.1), cA = Math.cos(t * 1.1), sB = Math.sin(t * 0.88), cB = Math.cos(t * 0.88);
    for (const p of particles) {
      p.ox = p.x;
      p.oy = p.y;
      if (p.sw) {
        // sin(t*1.1 + phase) and cos(t*0.88 + phase*0.8) via angle addition: no trig per dot
        p.hx = p.bx + (gust + (sA * p.pc + cA * p.ps) * 0.4) * p.sw;
        p.hy = p.by + (cB * p.qc - sB * p.qs) * p.sw * 0.35;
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
    if (glDots) return glDots.draw(particles, alpha);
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
    while (acc >= STEP && steps < 2) {
      update();
      acc -= STEP;
      steps++;
    }
    if (acc >= STEP) acc = 0; // too far behind: drop the backlog instead of piling up physics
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
