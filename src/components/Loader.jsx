import { useEffect, useRef, useState } from 'react';
import { projects } from '../data/content.js';
import './Loader.css';

const R = 64;
const C = 2 * Math.PI * R;
const MIN_TIME = 1800; // ms, so the ring always gets to draw

function preload(src) {
  return new Promise((res) => {
    const img = new Image();
    img.onload = img.onerror = res;
    img.src = src;
  });
}

// Ring loader: a thin white ring draws itself around a % counter.
export default function Loader({ onDone }) {
  const [pct, setPct] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const target = useRef(0);
  const shown = useRef(0);

  useEffect(() => {
    const start = performance.now();
    const tasks = [
      document.fonts?.ready ?? Promise.resolve(),
      document.fonts?.load('400 120px Anton') ?? Promise.resolve(),
      preload('/images/portrait.jpg'),
      ...projects.map((p) => preload(p.image)),
    ];
    let done = 0;
    tasks.forEach((t) =>
      Promise.resolve(t).then(() => {
        done += 1;
        target.current = (done / tasks.length) * 100;
      }),
    );

    let raf;
    const tick = (now) => {
      const timeCap = Math.max(0, Math.min(100, ((now - start) / MIN_TIME) * 100));
      const goal = Math.min(target.current, timeCap);
      shown.current += (goal - shown.current) * 0.08;
      if (goal - shown.current < 0.4) shown.current = goal;
      setPct(Math.floor(shown.current));
      if (shown.current >= 100) {
        setLeaving(true);
        setTimeout(onDone, 900);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onDone]);

  const ticks = Array.from({ length: 60 }, (_, i) => i);

  return (
    <div className={`loader ${leaving ? 'is-leaving' : ''}`} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Loading">
      <div className="loader-ring">
        <svg viewBox="0 0 160 160" aria-hidden="true">
          <g className="loader-ticks">
            {ticks.map((i) => (
              <line
                key={i}
                x1="80"
                y1="4"
                x2="80"
                y2={i % 5 === 0 ? 11 : 8}
                transform={`rotate(${i * 6} 80 80)`}
                opacity={i / 60 <= pct / 100 ? 0.9 : 0.18}
              />
            ))}
          </g>
          <circle className="loader-track" cx="80" cy="80" r={R} />
          <circle
            className="loader-progress"
            cx="80"
            cy="80"
            r={R}
            strokeDasharray={C}
            strokeDashoffset={C - (C * pct) / 100}
          />
        </svg>
        <span className="loader-pct">{String(pct).padStart(3, '0')}</span>
      </div>
      <div className="loader-meta mono-label">
        <span>K Karthik</span>
        <span>Portfolio · 2026</span>
      </div>
    </div>
  );
}
