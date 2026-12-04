import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { about, projects, experience, skills } from '../data/content.js';
import useReveal from '../hooks/useReveal.js';
import useReducedMotion from '../hooks/useReducedMotion.js';
import './About.css';

gsap.registerPlugin(ScrollTrigger);

// Small facts strip; every number is counted from the site's own data
const STATS = [
  [projects.length, 'Projects built'],
  [projects.filter((p) => p.live).length, 'Apps live online'],
  [parseInt(experience[0]?.time, 10) || 0, 'Months of ML research · CSIR 4PI'],
  [skills.reduce((n, g) => n + g.items.length, 0), 'Tools in the kit'],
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
        const o = { v: 0 };
        gsap.to(o, {
          v: end,
          duration: 1.6,
          ease: 'power3.out',
          onUpdate: () => (el.textContent = String(Math.round(o.v)).padStart(2, '0')),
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
        {STATS.map(([n, label], i) => (
          <li key={label} data-reveal style={{ '--d': i }}>
            <span className="about-stat-num" data-value={n}>
              {String(n).padStart(2, '0')}
            </span>
            <span className="about-stat-label mono-label">{label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
