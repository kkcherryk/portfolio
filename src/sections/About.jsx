import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { about, projects } from '../data/content.js';
import useReveal from '../hooks/useReveal.js';
import useReducedMotion from '../hooks/useReducedMotion.js';
import './About.css';

gsap.registerPlugin(ScrollTrigger);

// Facts strip. Counts come from the site's own data where possible.
const fmt = (n, pad) => (pad ? String(n).padStart(2, '0') : n.toLocaleString('en-IN'));
const STATS = [
  { value: projects.filter((p) => p.live).length, pad: true, label: 'Live apps shipped' },
  { value: projects.length, pad: true, label: 'End-to-end builds' },
  { value: 1000, suffix: '+', label: 'MRI slices processed · CSIR 4PI' },
  { value: 24, suffix: 'h', pad: true, label: 'Reply time on new enquiries' },
];

export default function About() {
  const root = useRef(null);
  const reduced = useReducedMotion();
  useReveal(root);

  // Words of the big paragraph light up one by one while scrolling
  useEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.about-lead .w',
        { opacity: 0.14 },
        {
          opacity: 1,
          stagger: 0.05,
          ease: 'none',
          scrollTrigger: { trigger: '.about-lead', start: 'top 80%', end: 'bottom 45%', scrub: true },
        },
      );
      // numbers count up once the strip scrolls into view
      gsap.utils.toArray('.about-stat-num').forEach((el) => {
        const end = Number(el.dataset.value);
        const pad = el.dataset.pad === '1';
        const suffix = el.dataset.suffix || '';
        const o = { v: 0 };
        gsap.to(o, {
          v: end,
          duration: 1.6,
          ease: 'power3.out',
          onUpdate: () => (el.textContent = fmt(Math.round(o.v), pad) + suffix),
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        });
      });
      gsap.fromTo(
        '.about-photo img',
        { scale: 1.15, yPercent: -4 },
        {
          scale: 1,
          yPercent: 4,
          ease: 'none',
          scrollTrigger: { trigger: '.about-photo', start: 'top bottom', end: 'bottom top', scrub: true },
        },
      );
    }, root);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section className="section about" id="about" ref={root}>
      <div className="section-head mono-label">
        <span>About</span>
        <span className="num">(04)</span>
      </div>

      <div className="about-grid">
        <figure className="about-poster" data-reveal>
          <div className="about-photo">
            <img src="/images/portrait.jpg" alt="Portrait of K Karthik" loading="lazy" />
          </div>
          <figcaption>
            <span className="about-poster-name">K KARTHIK</span>
            <span className="about-poster-credit mono-label">
              <span>Réal. K Karthik</span>
              <span>AI Engineer</span>
            </span>
          </figcaption>
        </figure>

        <div className="about-text">
          <p className="about-lead">
            {about.lead.map((chunk, i) => (
              <span key={i} className={`chunk ${chunk.s}`}>
                {chunk.t.split(' ').map((w, j) => (
                  <span key={j} className="w">
                    {w}{' '}
                  </span>
                ))}
              </span>
            ))}
          </p>

          <p className="about-body" data-reveal>
            {about.body}
          </p>

          <dl className="about-facts mono-label">
            {about.facts.map(([k, v], i) => (
              <div key={k} data-reveal style={{ '--d': i }}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <ul className="about-stats">
        {STATS.map(({ value, pad, suffix = '', label }, i) => (
          <li key={label} data-reveal style={{ '--d': i }}>
            <span className="about-stat-num" data-value={value} data-pad={pad ? '1' : '0'} data-suffix={suffix}>
              {fmt(value, pad) + suffix}
            </span>
            <span className="about-stat-label mono-label">{label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
