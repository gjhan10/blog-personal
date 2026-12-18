import { copyFileSync, existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
// Node 24 ejecuta TypeScript borrando los tipos: se reutilizan los datos de las notas sin duplicarlos.
import { NOTES } from '../src/app/data/notes.data.ts';

const SITE_URL = 'https://gjhan10.github.io/blog-personal';
const SITE_NAME = 'Jhan Gutierrez';
const dir = join('dist', 'blog-personal', 'browser');

const shell = existsSync(join(dir, 'index.csr.html')) ? 'index.csr.html' : 'index.html';
copyFileSync(join(dir, shell), join(dir, '404.html'));
writeFileSync(join(dir, '.nojekyll'), '');

// URL canónica de una carpeta: GitHub Pages redirige /ruta a /ruta/, así que se publica con barra final.
const pageUrl = (route) => (route ? `${SITE_URL}/${route}/` : `${SITE_URL}/`);
const xml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const routes = [];
(function walk(d) {
  for (const name of readdirSync(d)) {
    const p = join(d, name);
    if (statSync(p).isDirectory()) walk(p);
    // Las rutas que solo redirigen (p. ej. /aprendizaje) no van al sitemap.
    else if (name === 'index.html' && !readFileSync(p, 'utf8').includes('http-equiv="refresh"')) routes.push(relative(dir, d).split(sep).join('/'));
  }
})(dir);
routes.sort();

const noteDates = new Map(NOTES.map((n) => [`notas/${n.slug}`, n.date]));
const today = new Date().toISOString().slice(0, 10);
const urls = routes
  .map((r) => `  <url><loc>${xml(pageUrl(r))}</loc><lastmod>${noteDates.get(r) ?? today}</lastmod></url>`)
  .join('\n');
writeFileSync(join(dir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);

const rfc822 = (iso) => new Date(`${iso}T12:00:00Z`).toUTCString();
const items = NOTES.map((n) => {
  const link = pageUrl(`notas/${n.slug}`);
  return [
    '    <item>',
    `      <title>${xml(n.title)}</title>`,
    `      <link>${link}</link>`,
    `      <guid isPermaLink="true">${link}</guid>`,
    `      <pubDate>${rfc822(n.date)}</pubDate>`,
    `      <category>${xml(n.category)}</category>`,
    `      <description>${xml(n.summary)}</description>`,
    '    </item>',
  ].join('\n');
}).join('\n');
const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${xml(`Notas de ${SITE_NAME}`)}</title>
    <link>${pageUrl('notas')}</link>
    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml" />
    <description>Notas técnicas sobre Java, Spring Boot, WebFlux, Angular y despliegue.</description>
    <language>es</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${items}
  </channel>
</rss>
`;
writeFileSync(join(dir, 'feed.xml'), feed);

console.log(`post-build: 404.html <- ${shell}, .nojekyll, sitemap.xml (${routes.length} rutas), feed.xml (${NOTES.length} notas)`);
