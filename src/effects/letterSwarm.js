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
        c[i] = p.c || 0;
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
  } = {},
) {
  const glDots = createGLDots(canvas, [color]);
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
    if (!glDots) dots = makeDots(dpr, color);
    const old = particles;
    particles = pts.map(([hx, hy], i) => {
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
    for (const p of particles) {
      p.ox = p.x;
      p.oy = p.y;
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
      const img = dots[p.s];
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
