import { useEffect, useRef, useState } from 'react';
import { createFluid } from '../effects/fluid.js';
import { profile } from '../data/content.js';
import useClock from '../hooks/useClock.js';
import useReducedMotion from '../hooks/useReducedMotion.js';
import './Hero.css';

// Hero = your title + the colour fluid. Moving the cursor (or a finger) paints glossy ink
// that fades back to the plain gray page; a click/tap drops a bigger splash.
export default function Hero({ ready }) {
  const stage = useRef(null);
  const fluidCanvas = useRef(null);
  const fluid = useRef(null);
  const [noFluid, setNoFluid] = useState(false);
  const reduced = useReducedMotion();
  const time = useClock(profile.timezone);

  useEffect(() => {
    if (reduced) return;
    const c = fluidCanvas.current;
    const small = window.innerWidth < 768;
    const f = createFluid(c, { simRes: small ? 96 : 128, dyeRes: small ? 512 : 1024 });
    if (!f) {
      setNoFluid(true);
      return;
    }
    fluid.current = f;
    const size = () => {
      const r = c.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      f.setSize(Math.round(r.width * dpr), Math.round(r.height * dpr));
    };
    size();
    let rt;
    const onResize = () => {
      clearTimeout(rt);
      rt = setTimeout(size, 150); // resizing re-allocates GPU buffers: do it once, not on every event
    };
    window.addEventListener('resize', onResize);
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? f.resume() : f.pause()));
    io.observe(c);
    return () => {
      io.disconnect();
      clearTimeout(rt);
      window.removeEventListener('resize', onResize);
      f.destroy();
      fluid.current = null;
    };
  }, [reduced]);

  // A first splash when the page opens, so people see the effect exists
  useEffect(() => {
    if (!ready || reduced) return;
    const t = setTimeout(() => {
      const f = fluid.current;
      if (!f) return;
      // an uneven, swirling first blob (not a perfect circle)
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2 + Math.random();
        const r = 0.01 + Math.random() * 0.03;
        f.splat(0.5 + Math.cos(a) * r, 0.42 + Math.sin(a) * r * 1.4,
          Math.cos(a + 1.3) * 180, Math.sin(a + 1.3) * 180, 0.5 + Math.random() * 0.35, 0, 0.001 + Math.random() * 0.0012);
      }
    }, 500);
    return () => clearTimeout(t);
  }, [ready, reduced]);

  useEffect(() => {
    if (reduced) return;
    const el = stage.current;
    // The pointer is only recorded here; the fluid paints once per frame (see onFrame),
    // so a 1000 Hz mouse can't flood the GPU and fast strokes stay continuous.
    let last = null; // last painted point (px)
    let target = null; // latest pointer position (px)

    const toUv = (e) => {
      const r = el.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top, w: r.width, h: r.height };
    };

    const move = (e) => {
      // touch paints only while the finger is down; mouse paints on hover
      if (e.pointerType !== 'mouse' && e.buttons === 0 && e.pressure === 0) return;
      const p = toUv(e);
      if (p.x < 0 || p.y < 0 || p.x > p.w || p.y > p.h) {
        last = target = null;
        return;
      }
      target = p;
      if (!last) last = { ...p };
    };

    // Idle "breeze": while nobody touches the hero, a soft splat drifts along a slow
    // sine path, laying down a silk ribbon like the reference picture.
    let idle = 0, bt = Math.random() * 10;
    const breeze = (f, dt) => {
      bt += dt;
      const x = ((bt * 0.07) % 1.3) - 0.15;
      const y = 0.5 + Math.sin(bt * 0.55) * 0.16 + Math.sin(bt * 1.3) * 0.04;
      const vy = Math.cos(bt * 0.55) * 0.55 * 0.16 + Math.cos(bt * 1.3) * 1.3 * 0.04;
      f.splat(x, y, 0.07 * 900, vy * 900, 0.014, 0, 0.0012);
    };

    const paint = (dt) => {
      const f = fluid.current;
      if (!f) return;
      idle += dt;
      if (idle > 2.5) breeze(f, dt);
      if (!target || !last) return;
      const dx = target.x - last.x, dy = target.y - last.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 0.5) return;
      idle = 0;
      // velocity in px per 1/60 s, so the push feels the same at any refresh rate
      const k = 1 / 60 / Math.max(dt, 1 / 240);
      const vx = dx * k, vy = dy * k;
      // fill long moves with evenly spaced splats → one smooth ribbon, no dotted gaps
      const n = Math.min(10, Math.max(1, Math.ceil(dist / 10)));
      const amt = Math.min(0.42, 0.12 + (dist / n) * 0.015);
      for (let i = 1; i <= n; i++) {
        const t = i / n;
        const x = last.x + dx * t, y = last.y + dy * t;
        f.splat(x / target.w, 1 - y / target.h, (vx * 3.5) / n, (-vy * 3.5) / n, amt, 0, 0.0013);
      }
      last = { ...target };
    };
    if (fluid.current) fluid.current.onFrame = paint;

    const down = (e) => {
      const f = fluid.current;
      if (!f || e.target.closest('a, button')) return;
      const p = toUv(e);
      const u = p.x / p.w, v = 1 - p.y / p.h;
      f.splat(u, v, 0, 0, 0.9, 0, 0.0028);
      target = p;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + Math.random() * 0.5;
        const force = 180 + Math.random() * 220;
        f.splat(u, v, Math.cos(a) * force, Math.sin(a) * force, 0.35, 0, 0.0014);
      }
      last = p;
    };

    const leave = () => (last = target = null);

    window.addEventListener('pointermove', move, { passive: true });
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointerleave', leave);
    return () => {
      if (fluid.current) fluid.current.onFrame = null;
      window.removeEventListener('pointermove', move);
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointerleave', leave);
    };
  }, [reduced]);

  return (
    <section className={`hero ${ready ? 'is-ready' : ''}`} id="top">
      <div className="hero-stage" ref={stage}>
        <div className="hero-bg" aria-hidden="true" />
        <canvas ref={fluidCanvas} className={`hero-fluid ${noFluid || reduced ? 'is-off' : ''}`} aria-hidden="true" />
      </div>

      <div className="hero-ui">
        <h1 className="hero-title">
          <span className="sr-only">K Karthik, </span>
          <span className="hero-line l1">Agentic</span>
          <span className="hero-line l2">
            <span className="hero-swash" aria-hidden="true">
              <svg viewBox="0 0 220 160" preserveAspectRatio="none">
                <path d="M4 156 C 30 112, 62 52, 104 24 C 130 8, 160 6, 176 22 C 186 34, 170 48, 152 40" />
                <path d="M22 158 C 52 118, 84 66, 122 38 C 156 14, 196 10, 218 2" />
                <path d="M0 132 C 46 128, 96 104, 140 70 C 160 54, 176 40, 186 28" />
              </svg>
            </span>
            <em>AI</em>
          </span>
          <span className="hero-line l3">Engineer</span>
        </h1>

        <div className="hero-info mono-label">
          <span className="hero-corner tl" aria-hidden="true" />
          <span className="hero-corner tr" aria-hidden="true" />
          <p>({profile.status})</p>
          <p>
            Currently in {profile.location}
            <br />
            <span className="hero-dot" aria-hidden="true" />
            {time} ({profile.tzLabel})
          </p>
          <p className="hero-name">
            <span className="hero-square" aria-hidden="true" />
            K Karthik
          </p>
          <p className="hero-role">
            ML · Data
            <br />
            Full-stack
          </p>
        </div>

        <div className="hero-bottom">
          <div className="hero-bottom-left">
            <a href="#projects" className="hero-scroll" aria-label="Scroll to Projects">
              <span aria-hidden="true">↓</span>
            </a>
            <p className="hero-tagline mono-label">{profile.tagline}</p>
          </div>
          <p className="hero-hint mono-label" aria-hidden="true">
            {reduced ? '' : 'Move to paint · click to splash'}
          </p>
          <ul className="hero-links mono-label">
            {profile.links.map((l) => (
              <li key={l.label}>
                <a className="arrow-link" href={l.href} target="_blank" rel="noreferrer">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
