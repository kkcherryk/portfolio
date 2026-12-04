import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { skills, projects, experience } from '../data/content.js';
import useReveal from '../hooks/useReveal.js';
import useReducedMotion from '../hooks/useReducedMotion.js';
import './Skills.css';

gsap.registerPlugin(ScrollTrigger);

// Where each tool was actually used (from project + experience stacks), e.g. "PyTorch → Multi-Agent, CSIR 4PI"
const ALIASES = { 'Vision Transformers': ['ViT'], React: ['React', 'React 19'] };
const usedIn = (item) => {
  const names = ALIASES[item] || [item];
  const hit = (stack) => stack.some((s) => names.some((n) => s.toLowerCase() === n.toLowerCase()));
  return [
    ...projects.filter((p) => hit(p.stack || [])).map((p) => (p.short || p.title).split(' ')[0].replace('.ai', '')),
    ...experience.filter((e) => hit(e.stack || [])).map(() => 'CSIR 4PI'),
  ];
};

// Pinned sideways slide: scrolling down moves the cards left (desktop).
// Phones get a native swipe row with snap points instead.
export default function Skills() {
  const root = useRef(null);
  const track = useRef(null);
  const bar = useRef(null);
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();
  useReveal(root);

  useEffect(() => {
    if (reduced) return;
    const mm = gsap.matchMedia();
    mm.add('(min-width: 900px)', () => {
      const el = track.current;
      const dist = () => Math.max(0, el.scrollWidth - window.innerWidth);
      const cards = [...el.querySelectorAll('.skill-card')];
      const tween = gsap.to(el, {
        x: () => -dist(),
        ease: 'none',
        scrollTrigger: {
          trigger: root.current.querySelector('.skills-pin'),
          start: 'top top',
          end: () => `+=${dist()}`,
          pin: true,
          scrub: 0.8, // eases the track toward the scroll position → buttery glide
          invalidateOnRefresh: true,
          onUpdate: (st) => {
            if (bar.current) bar.current.style.transform = `scaleX(${st.progress})`;
            setActive(Math.min(cards.length - 1, Math.round(st.progress * (cards.length - 1))));
          },
        },
      });
      // each card's big number drifts a little slower than the card (parallax depth)
      cards.forEach((c) => {
        gsap.fromTo(
          c.querySelector('.skill-card-num'),
          { xPercent: 18 },
          {
            xPercent: -18,
            ease: 'none',
            scrollTrigger: { trigger: c, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true },
          },
        );
      });
    });
    return () => mm.revert();
  }, [reduced]);

  return (
    <section className="skills" id="skills" ref={root}>
      <div className="skills-pin">
        <div className="skills-top">
          <div className="section-head mono-label">
            <span>Skills</span>
            <span className="num">(02)</span>
          </div>
          <div className="skills-heading">
            <h2 className="section-title" data-reveal>
              Tools I <em>think</em> with
            </h2>
            <p className="skills-count mono-label" aria-hidden="true">
              {String(active + 1).padStart(2, '0')} / {String(skills.length).padStart(2, '0')}
              <span className="skills-progress">
                <span ref={bar} />
              </span>
            </p>
          </div>
        </div>

        <ol className="skills-track" ref={track}>
          {skills.map((group, i) => (
            <li className="skill-card" key={group.label}>
              <span className="skill-card-num" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <div className="skill-card-head">
                <h3 className="skill-card-title">{group.label}</h3>
                <p className="skill-card-note">{group.note}</p>
              </div>
              <ul className="skill-list">
                {group.items.map((item) => {
                  const where = usedIn(item);
                  return (
                    <li key={item}>
                      <span className="skill-name">{item}</span>
                      {where.length > 0 && <span className="skill-where mono-label">{where.slice(0, 2).join(' · ')}</span>}
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
