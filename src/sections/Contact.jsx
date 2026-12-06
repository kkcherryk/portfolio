import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { profile } from '../data/content.js';
import useClock from '../hooks/useClock.js';
import useReveal from '../hooks/useReveal.js';
import useReducedMotion from '../hooks/useReducedMotion.js';
import { scrollToTarget } from '../lib/smooth.js';
import './Contact.css';

const MENU = [
  ['Projects', 'projects'],
  ['Skills', 'skills'],
  ['Experience', 'experience'],
  ['About', 'about'],
];

// Closing footer on paper white. It sits *under* the page (sticky, z-index below),
// so the dark page slides up off it like a curtain as you reach the end.
export default function Contact() {
  const root = useRef(null);
  const magnet = useRef(null);
  const [copied, setCopied] = useState(false);
  const time = useClock(profile.timezone);
  const reduced = useReducedMotion();
  useReveal(root);

  // the round copy button leans toward the cursor
  useEffect(() => {
    const el = magnet.current;
    if (!el || reduced || !window.matchMedia('(hover: hover)').matches) return;
    let raf;
    const move = (e) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - (r.left + r.width / 2);
      const y = e.clientY - (r.top + r.height / 2);
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => (el.style.transform = `translate(${x * 0.28}px, ${y * 0.28}px)`));
    };
    const reset = () => {
      cancelAnimationFrame(raf);
      el.style.transform = '';
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', reset);
    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', reset);
    };
  }, [reduced]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  return (
    <footer className="contact" id="contact" ref={root}>
      <div className="contact-inner">
        <div className="contact-top mono-label">
          <span>Contact (05)</span>
          <span className="contact-status">
            <i aria-hidden="true" /> {profile.availability}
          </span>
        </div>

        <h2 className="contact-title">
          <span className="line" data-reveal>
            <span>Have an idea?</span>
          </span>
          <span className="line" data-reveal style={{ '--d': 1 }}>
            <span>
              Let's build it <em>together.</em>
            </span>
          </span>
        </h2>

        <div className="contact-mail" data-reveal style={{ '--d': 2 }}>
          <a className="contact-email" href={`mailto:${profile.email}`}>
            {profile.email}
          </a>
          <button ref={magnet} className="contact-copy" onClick={copy} aria-live="polite">
            <span>{copied ? 'Copied ✓' : 'Copy email'}</span>
          </button>
        </div>

        <div className="contact-ctas" data-reveal style={{ '--d': 3 }}>
          <a className="contact-cta is-solid" href={`mailto:${profile.email}?subject=${encodeURIComponent('New project')}`}>
            Start a project →
          </a>
          <a className="contact-cta" href={`mailto:${profile.email}?subject=${encodeURIComponent('Full-time role')}`}>
            Hiring full-time?
          </a>
        </div>

        <div className="contact-grid mono-label">
          <div>
            <p className="contact-k">Menu</p>
            <ul>
              {MENU.map(([label, id]) => (
                <li key={id}>
                  <Link to={`/#${id}`}>{label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="contact-k">Elsewhere</p>
            <ul>
              {profile.links.map((l) => (
                <li key={l.label}>
                  <a href={l.href} target="_blank" rel="noreferrer">
                    {l.label} ↗
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="contact-k">Local time</p>
            <p className="contact-v">
              {profile.location}
              <br />
              {time} {profile.tzLabel}
            </p>
          </div>
          <div>
            <p className="contact-k">This site</p>
            <p className="contact-v">Designed & coded by me · React, Three.js, WebGL fluid, GSAP, Lenis</p>
          </div>
        </div>

        <div className="contact-bottom mono-label">
          <span>© 2026 K Karthik</span>
          <button className="contact-top-btn" onClick={() => scrollToTarget(0)}>
            Back to top ↑
          </button>
        </div>
      </div>
    </footer>
  );
}
