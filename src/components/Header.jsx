import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { lockScroll } from '../lib/smooth.js';
import './Header.css';

const NAV = [
  ['Projects', 'projects'],
  ['Skills', 'skills'],
  ['Experience', 'experience'],
  ['About', 'about'],
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const bar = useRef(null);
  const location = useLocation();

  useEffect(() => setOpen(false), [location.pathname, location.hash]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    lockScroll(open);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  // Scroll progress line under the KK mark
  useEffect(() => {
    let raf;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? window.scrollY / max : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
      raf = null;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <header className={`header ${open ? 'is-open' : ''}`}>
      <div className="header-left">
        <Link to="/" className="header-mark" aria-label="K Karthik, home">
          KK
        </Link>
        <div className="header-progress" aria-hidden="true">
          <span ref={bar} />
        </div>
      </div>

      <nav className="header-nav mono-label" aria-label="Main">
        {NAV.map(([label, id]) => (
          <Link key={id} to={`/#${id}`}>
            {label}
          </Link>
        ))}
      </nav>

      <div className="header-right">
        <Link to="/#contact" className="outline-btn header-contact">
          Contact
        </Link>
        <button
          className="header-menu mono-label"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? 'Close' : 'Menu'}
        </button>
      </div>

      <div id="mobile-menu" className="mobile-menu" aria-hidden={!open}>
        <nav aria-label="Mobile">
          {[...NAV, ['Contact', 'contact']].map(([label, id], i) => (
            <Link key={id} to={`/#${id}`} style={{ '--i': i }} tabIndex={open ? 0 : -1}>
              <span className="mono-label">0{i + 1}</span>
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
