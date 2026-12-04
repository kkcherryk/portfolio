import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { experience } from '../data/content.js';
import useReveal from '../hooks/useReveal.js';
import useReducedMotion from '../hooks/useReducedMotion.js';
import './Experience.css';

gsap.registerPlugin(ScrollTrigger);

// Timeline whose white line draws itself while you scroll.
export default function Experience() {
  const root = useRef(null);
  const reduced = useReducedMotion();
  useReveal(root);

  useEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.timeline-line span',
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: { trigger: '.timeline', start: 'top 75%', end: 'bottom 60%', scrub: true },
        },
      );
    }, root);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section className="section experience" id="experience" ref={root}>
      <div className="section-head mono-label">
        <span>Experience</span>
        <span className="num">(03)</span>
      </div>
      <h2 className="section-title" data-reveal>
        Where I've <em>worked</em>
      </h2>

      <div className="timeline">
        <div className="timeline-line" aria-hidden="true">
          <span />
        </div>
        <ol className="timeline-list">
        {experience.map((job, i) => (
          <li className="timeline-item" key={job.org} data-reveal style={{ '--d': i }}>
            <span className="timeline-node" aria-hidden="true" />
            <div className="timeline-meta mono-label">
              <span>{String(i + 1).padStart(2, '0')}</span>
              <span>{job.time}</span>
            </div>
            <div className="timeline-body">
              <h3>{job.org}</h3>
              <p className="timeline-role mono-label">{job.role}</p>
              <ul>
                {job.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              <p className="timeline-stack mono-label">{job.stack.join(' · ')}</p>
            </div>
          </li>
        ))}
        </ol>
      </div>
    </section>
  );
}
