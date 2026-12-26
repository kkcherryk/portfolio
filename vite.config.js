import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { profile, projects } from './src/data/content.js';

const SITE = 'https://kkarthik-portfolio.web.app';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

// Link-preview tags (LinkedIn, WhatsApp, X read raw HTML and never run the app's JS).
function tags({ title, description, path, image, width, height }) {
  const url = SITE + path;
  const img = SITE + image;
  return [
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(profile.name)}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${img}" />`,
    ...(width ? [`<meta property="og:image:width" content="${width}" />`, `<meta property="og:image:height" content="${height}" />`] : []),
    `<meta name="twitter:card" content="summary_large_image" />`,
  ].join('\n    ');
}

// Writes one HTML file per project (own title + preview), plus robots.txt and sitemap.xml.
function sharePages() {
  return {
    name: 'share-pages',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const index = bundle['index.html'];
      const base = String(index.source);
      const page = (m) =>
        base
          .replace(/<title>.*?<\/title>/, () => `<title>${esc(m.title)}</title>`)
          .replace(/<meta name="description"[^>]*>/, () => `<meta name="description" content="${esc(m.description)}" />\n    ${tags(m)}`);
      const emit = (fileName, source) => this.emitFile({ type: 'asset', fileName, source });

      index.source = page({
        title: 'K Karthik · AI Engineer',
        description: 'I build LLM agents, multi-agent systems and ML apps, from the data to the interface. Based in Bengaluru, available for freelance.',
        path: '/',
        image: '/images/og.jpg',
        width: 1200,
        height: 630,
      });
      for (const p of projects) {
        emit(`projects/${p.slug}.html`, page({ title: `${p.title} · K Karthik`, description: p.summary, path: `/projects/${p.slug}`, image: p.image }));
      }
      const paths = ['/', ...projects.map((p) => `/projects/${p.slug}`)];
      emit('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
      emit(
        'sitemap.xml',
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((p) => `  <url><loc>${SITE}${p}</loc></url>`).join('\n')}\n</urlset>\n`
      );
    },
  };
}

export default defineConfig({
  plugins: [react(), sharePages()],
  server: { port: 5173 },
});
