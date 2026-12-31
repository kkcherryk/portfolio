import { useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { projects } from '../data/content.js';
import useReveal from '../hooks/useReveal.js';
import NotFound from './NotFound.jsx';
import './ProjectPage.css';

export default function ProjectPage() {
  const { slug } = useParams();
  const root = useRef(null);
  const index = projects.findIndex((p) => p.slug === slug);
  useReveal(root, [slug]);
  if (index < 0) return <NotFound />;

  const p = projects[index];
  const next = projects[(index + 1) % projects.length];

  return (
    <main className="project" ref={root} key={slug}>
      <header className="project-hero section">
        <Link to="/#projects" className="project-back mono-label">
          ← All projects
        </Link>
        <p className="mono-label project-index" data-reveal>
          Project {String(index + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
        </p>
        <h1 className="project-title" data-reveal style={{ '--d': 1 }}>
          {p.title}
        </h1>
        <p className="project-summary" data-reveal style={{ '--d': 2 }}>
          {p.summary}
        </p>

        <dl className="project-meta mono-label" data-reveal style={{ '--d': 3 }}>
          <div>
            <dt>Year</dt>
            <dd>{p.year}</dd>
          </div>
          <div>
            <dt>Role</dt>
            <dd>{p.role}</dd>
          </div>
          <div>
            <dt>Links</dt>
            <dd className="project-links">
              {p.live && (
                <a className="arrow-link" href={p.live} target="_blank" rel="noreferrer">
                  Live site
                </a>
              )}
              {p.github && (
                <a className="arrow-link" href={p.github} target="_blank" rel="noreferrer">
                  GitHub
                </a>
              )}
            </dd>
          </div>
        </dl>
      </header>

      <section className="project-gallery">
        {p.gallery.map((src, i) => (
          <figure key={src} data-reveal className={i === 0 ? 'is-main' : ''}>
            <img src={src} alt={`${p.title} screenshot ${i + 1}`} loading={i === 0 ? 'eager' : 'lazy'} />
          </figure>
        ))}
      </section>

      <section className="section project-how">
        <div className="section-head mono-label">
          <span>How it works</span>
          <span className="num">({p.how.length} steps)</span>
        </div>
        <ol>
          {p.how.map(([title, text], i) => (
            <li key={title} data-reveal style={{ '--d': i }}>
              <span className="mono-label step-num">{String(i + 1).padStart(2, '0')}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="section project-facts">
        <div data-reveal>
          <div className="section-head mono-label">
            <span>Results</span>
          </div>
          <ul className="project-results">
            {p.results.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </div>
        <div data-reveal style={{ '--d': 1 }}>
          <div className="section-head mono-label">
            <span>Built with</span>
          </div>
          <ul className="project-stack mono-label">
            {p.stack.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
        {p.team && (
          <div data-reveal style={{ '--d': 2 }}>
            <div className="section-head mono-label">
              <span>Team</span>
            </div>
            {p.leads?.length ? (
              <ul className="project-team">
                {p.leads.map((l) => (
                  <li key={l.email}>
                    <span>{l.name}</span>
                    <a className="mono-label" href={`mailto:${l.email}`}>
                      {l.email}
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mono-label project-team-soon">Team leads: details coming soon</p>
            )}
          </div>
        )}
      </section>

      <Link to={`/projects/${next.slug}`} className="project-next section">
        <span className="mono-label">Next project</span>
        <span className="project-next-title">{next.title}</span>
        <span className="mono-label project-next-go">↗</span>
      </Link>
    </main>
  );
}
