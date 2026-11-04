// Genera las imágenes para redes sociales (1200x630) en public/og/ con Chrome sin interfaz.
// Uso: node scripts/og-images.mjs [ruta-a-chrome]
// Se ejecuta a mano cuando cambian los cursos; las imágenes generadas se guardan en el repositorio.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const chrome = process.argv[2] ?? process.env.CHROME_BIN ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const out = resolve('public', 'og');
mkdirSync(out, { recursive: true });

// Los datos de los cursos están en TypeScript con un import; se leen los campos necesarios con expresiones regulares.
const source = readFileSync('src/app/data/courses.data.ts', 'utf8');
const courses = [...source.matchAll(/id: '([^']+)',\s*badge: '([^']+)',\s*title: '([^']+)',\s*desc: '([^']+)'/g)].map(([, id, badge, title, desc]) => ({ id, badge, title, desc }));
if (courses.length === 0) throw new Error('No se encontraron cursos en courses.data.ts');

const avatar = `data:image/jpeg;base64,${readFileSync('src/assets/avatar.jpg').toString('base64')}`;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const page = ({ kicker, title, body }) => `<!doctype html><html lang="es"><head><meta charset="utf-8"><style>
  * { box-sizing: border-box; margin: 0; }
  html, body { width: 1200px; height: 630px; overflow: hidden; }
  body { font-family: 'Segoe UI', system-ui, sans-serif; background: #0f1114; color: #f2f1ed; padding: 72px 80px; display: flex; flex-direction: column; }
  .kicker { display: inline-block; align-self: flex-start; padding: 10px 20px; border-radius: 999px; background: #3558c8; color: #fff; font-size: 26px; font-weight: 600; letter-spacing: 0.04em; }
  h1 { margin-top: 40px; font-size: 76px; line-height: 1.05; font-weight: 600; letter-spacing: -0.03em; max-width: 1000px; }
  p { margin-top: 28px; font-size: 32px; line-height: 1.35; color: #b9bcc4; max-width: 980px; }
  footer { margin-top: auto; display: flex; align-items: center; gap: 22px; font-size: 28px; color: #f2f1ed; }
  footer img { width: 72px; height: 72px; border-radius: 50%; object-fit: cover; }
  footer span { color: #8d929c; }
</style></head><body>
  <div class="kicker">${esc(kicker)}</div>
  <h1>${esc(title)}</h1>
  <p>${esc(body)}</p>
  <footer><img src="${avatar}" alt=""><div><strong>Jhan Gutierrez</strong><br><span>gjhan10.github.io/blog-personal</span></div></footer>
</body></html>`;

const cards = [
  { file: 'default', kicker: 'DESARROLLO DE SOFTWARE', title: 'Java backend, Spring Boot y Angular', body: 'Cursos gratuitos con código ejecutable, proyectos y notas técnicas.' },
  ...courses.map((c) => ({ file: c.id, kicker: `CURSO GRATUITO · ${c.badge}`, title: c.title, body: c.desc })),
];

const tmp = mkdtempSync(join(tmpdir(), 'og-'));
try {
  for (const card of cards) {
    const html = join(tmp, `${card.file}.html`);
    writeFileSync(html, page(card));
    execFileSync(chrome, [
      '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
      '--window-size=1200,630', `--screenshot=${join(out, `${card.file}.png`)}`, pathToFileURL(html).href,
    ], { stdio: 'ignore' });
    console.log(`og/${card.file}.png`);
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
