import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { projects } from '../data/content.js';
import { createProjectSpace } from '../effects/projectSpace.js';
import useReducedMotion from '../hooks/useReducedMotion.js';
import './Projects.css';

export default function Projects() {
  const section = useRef(null);
  const canvas = useRef(null);
  const labels = useRef([]);
  const counter = useRef(null);
  const space = useRef(null);
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const [fallback, setFallback] = useState(reduced);
  const [active, setActive] = useState(0);

  useEffect(() => setFallback(reduced), [reduced]);

  useEffect(() => {
    if (fallback) return;
    const s = createProjectSpace(canvas.current, projects, {
      onFocus(best, info) {
        info.forEach((p, i) => {
          const el = labels.current[i];
          if (!el) return;
          const show = p.visible && p.focus > 0.35;
          // keep the label fully on screen
          const half = el.offsetWidth / 2 + 16;
          const vw = el.parentElement.clientWidth;
          const x = Math.min(Math.max(p.x, half), vw - half);
          const y = Math.min(p.y + 14, el.parentElement.clientHeight - 120);
          el.style.transform = `translate3d(${x}px, ${y}px, 0) translateX(-50%)`;
          el.style.opacity = show ? Math.min(1, (p.focus - 0.35) * 3) : 0;
          el.style.pointerEvents = show ? 'auto' : 'none';
        });
        if (counter.current) counter.current.textContent = String(best + 1).padStart(2, '0');
        setActive((a) => (a === best ? a : best));
      },
    });
    if (!s) {
      setFallback(true);
      return;
    }
    space.current = s;

    const onScroll = () => {
      const r = section.current.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      s.setProgress(total > 0 ? -r.top / total : 0);
    };
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? s.start() : s.stop()), { rootMargin: '100px' });
    io.observe(section.current);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', s.resize);
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', s.resize);
      s.destroy();
      space.current = null;
    };
  }, [fallback]);

  if (fallback) return <ProjectsList />;

  const current = projects[active];

  return (
    <section className="projects" id="projects" ref={section} style={{ '--count': projects.length }}>
      <div className="projects-sticky">
        <canvas
          ref={canvas}
          className="projects-canvas"
          onPointerMove={(e) => space.current?.pointer(e)}
          onPointerLeave={() => space.current?.leave()}
          onClick={(e) => {
            const i = space.current?.pointer(e);
            if (i >= 0) navigate(`/projects/${projects[i].slug}`);
          }}
          aria-hidden="true"
        />

        <div className="projects-hud mono-label">
          <div className="projects-hud-top">
            <span>Selected work (01)</span>
            <span>
              <span ref={counter}>01</span> / {String(projects.length).padStart(2, '0')}
            </span>
          </div>
          <div className="projects-hud-bottom">
            <span className="projects-hint">Scroll to fly through ↓</span>
            <span className="projects-current">
              {current.year} · {current.role}
            </span>
          </div>
        </div>

        {projects.map((p, i) => (
          <Link
            key={p.slug}
            to={`/projects/${p.slug}`}
            className="projects-label mono-label"
            ref={(el) => (labels.current[i] = el)}
          >
            <span className="projects-label-name">{p.short}</span>
            <span className="projects-label-go">View project ↗</span>
          </Link>
        ))}
      </div>

      {/* accessible list for screen readers and keyboard users */}
      <ul className="sr-only">
        {projects.map((p) => (
          <li key={p.slug}>
            <Link to={`/projects/${p.slug}`}>
              {p.title}, {p.year}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

// Simple list used when WebGL is off or the visitor prefers reduced motion.
function ProjectsList() {
  return (
    <section className="section projects-list" id="projects">
      <div className="section-head mono-label">
        <span>Selected work</span>
        <span className="num">(01)</span>
      </div>
      <ul>
        {projects.map((p, i) => (
          <li key={p.slug}>
            <Link to={`/projects/${p.slug}`}>
              <img src={p.image} alt="" loading="lazy" />
              <span className="mono-label">{String(i + 1).padStart(2, '0')} · {p.year}</span>
              <h3>{p.title}</h3>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
