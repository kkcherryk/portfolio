import { useEffect, useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Loader from './components/Loader.jsx';
import Cursor from './components/Cursor.jsx';
import Header from './components/Header.jsx';
import Home from './pages/Home.jsx';
import ProjectPage from './pages/ProjectPage.jsx';
import NotFound from './pages/NotFound.jsx';
import { projects } from './data/content.js';
import { startSmoothScroll, stopSmoothScroll, scrollToTarget, lockScroll } from './lib/smooth.js';

export default function App() {
  const [loaded, setLoaded] = useState(false);
  const location = useLocation();

  useEffect(() => {
    startSmoothScroll();
    return stopSmoothScroll;
  }, []);

  useEffect(() => {
    document.body.classList.toggle('is-loading', !loaded);
    lockScroll(!loaded);
  }, [loaded]);

  // Tab title follows the page.
  useEffect(() => {
    const p = projects.find((x) => location.pathname === `/projects/${x.slug}`);
    document.title = p ? `${p.title} · K Karthik` : 'K Karthik · AI Engineer';
  }, [location.pathname]);

  // Jump to top on page change, or to a #section when the URL has one.
  useEffect(() => {
    if (location.hash) {
      const el = document.querySelector(location.hash);
      if (el) {
        requestAnimationFrame(() => scrollToTarget(el));
        return;
      }
    }
    scrollToTarget(0, { immediate: true });
  }, [location.pathname, location.hash]);

  return (
    <>
      {!loaded && <Loader onDone={() => setLoaded(true)} />}
      <Cursor />
      <Header />
      <Routes>
        <Route path="/" element={<Home ready={loaded} />} />
        <Route path="/projects/:slug" element={<ProjectPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
