import { useEffect, useRef } from 'react';
import './Cursor.css';

// Small white dot that follows the mouse, grows over links/buttons.
// Only on devices with a real mouse; hidden on touch.
export default function Cursor() {
  const dot = useRef(null);

  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    document.body.classList.add('has-cursor');
    const el = dot.current;
    let x = -100, y = -100, cx = x, cy = y, raf;

    const move = (e) => {
      x = e.clientX;
      y = e.clientY;
      const t = e.target.closest?.('a, button, [data-cursor]');
      el.classList.toggle('is-hover', !!t);
      el.classList.toggle('is-drag', !!e.target.closest?.('[data-cursor="drag"]'));
      el.classList.remove('is-hidden');
    };
    const leave = () => el.classList.add('is-hidden');
    const down = () => el.classList.add('is-down');
    const up = () => el.classList.remove('is-down');

    const loop = () => {
      cx += (x - cx) * 0.35;
      cy += (y - cy) * 0.35;
      el.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    document.addEventListener('mouseleave', leave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      document.removeEventListener('mouseleave', leave);
      document.body.classList.remove('has-cursor');
    };
  }, []);

  return (
    <div className="cursor is-hidden" ref={dot} aria-hidden="true">
      <span />
    </div>
  );
}
