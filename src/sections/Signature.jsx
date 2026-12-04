import { useEffect, useRef, useState } from 'react';
import { createLetterSwarm } from '../effects/letterSwarm.js';
import { profile } from '../data/content.js';
import useClock from '../hooks/useClock.js';
import useReducedMotion from '../hooks/useReducedMotion.js';
import './Signature.css';

const HOLD_MS = 220;

// Closing section: your name drawn by a flock of tiny letters (light background).
export default function Signature() {
  const root = useRef(null);
  const canvas = useRef(null);
  const swarm = useRef(null);
  const [holding, setHolding] = useState(false);
  const reduced = useReducedMotion();
  const time = useClock(profile.timezone);

  useEffect(() => {
    if (reduced) return;
    let s;
    let cancelled = false;
    let io;
    (async () => {
      try {
        await document.fonts.load('100px Anton');
      } catch {
        /* fallback font */
      }
      if (cancelled) return;
      s = createLetterSwarm(canvas.current, { word: 'K KARTHIK' });
      swarm.current = s;
      s.pause();
      io = new IntersectionObserver(([e]) => (e.isIntersecting ? s.resume() : s.pause()), { rootMargin: '100px' });
      io.observe(root.current);
    })();
    let timer;
    const onResize = () => {
      clearTimeout(timer);
      timer = setTimeout(() => swarm.current?.resize(), 200);
    };
    window.addEventListener('resize', onResize);
    return () => {
      cancelled = true;
      io?.disconnect();
      clearTimeout(timer);
      window.removeEventListener('resize', onResize);
      s?.destroy();
      swarm.current = null;
    };
  }, [reduced]);

  useEffect(() => {
    if (reduced) return;
    const el = canvas.current;
    const st = { down: false, hold: false, sx: 0, sy: 0, timer: 0 };
    const pos = (e) => {
      const r = el.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };
    const startHold = (x, y) => {
      st.hold = true;
      setHolding(true);
      swarm.current?.hold(x, y);
    };
    const down = (e) => {
      const [x, y] = pos(e);
      Object.assign(st, { down: true, hold: false, sx: x, sy: y });
      clearTimeout(st.timer);
      st.timer = setTimeout(() => st.down && startHold(x, y), HOLD_MS);
      swarm.current?.pointerMove(x, y);
    };
    const move = (e) => {
      const [x, y] = pos(e);
      if (st.down && !st.hold && e.pointerType === 'mouse' && Math.hypot(x - st.sx, y - st.sy) > 8) {
        clearTimeout(st.timer);
        startHold(x, y);
      }
      // touch only stirs while the finger is down; mouse stirs on hover
      if (e.pointerType === 'mouse' || st.down) swarm.current?.pointerMove(x, y);
    };
    const up = () => {
      clearTimeout(st.timer);
      if (st.hold) {
        swarm.current?.release();
        setHolding(false);
      }
      st.down = false;
      st.hold = false;
    };
    const leave = (e) => {
      if (e.pointerType === 'mouse') swarm.current?.pointerLeave();
    };
    const touchMove = (e) => st.hold && e.preventDefault();

    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    el.addEventListener('touchmove', touchMove, { passive: false });
    return () => {
      clearTimeout(st.timer);
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      el.removeEventListener('touchmove', touchMove);
    };
  }, [reduced]);

  return (
    <section className={`signature ${holding ? 'is-holding' : ''}`} ref={root} aria-label="K Karthik">
      <div className="signature-top mono-label">
        <span>K Karthik</span>
        <span>
          {profile.location} · {time} {profile.tzLabel}
        </span>
      </div>

      <canvas ref={canvas} className="signature-canvas" data-cursor="drag" aria-hidden="true" />
      {reduced && <p className="signature-static" aria-hidden="true">K KARTHIK</p>}

      <div className="signature-card">
        <p className="signature-card-title">Murmuration</p>
        <p className="signature-card-hint">
          {holding ? 'Let go and they fly home.' : 'Move through the dots, or hold and drag to chase them.'}
        </p>
      </div>
    </section>
  );
}
