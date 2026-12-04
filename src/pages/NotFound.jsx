import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <main className="section" style={{ minHeight: '100svh', display: 'grid', placeContent: 'center', textAlign: 'center' }}>
      <h1 className="section-title" style={{ marginBottom: 24 }}>
        Lost in <em>space</em>
      </h1>
      <Link to="/" className="outline-btn" style={{ justifySelf: 'center' }}>
        Back home
      </Link>
    </main>
  );
}
