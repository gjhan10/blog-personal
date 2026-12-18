import { COURSES, courseRoute, isEvalTitle, lessonPath } from '../../data/courses.data';
import { NOTES } from '../../data/notes.data';
import { PROJECTS } from '../../data/projects.data';

export type SearchGroup = 'Lecciones' | 'Cursos' | 'Notas' | 'Proyectos' | 'Páginas';

export const GROUP_ORDER: SearchGroup[] = ['Lecciones', 'Cursos', 'Notas', 'Proyectos', 'Páginas'];

export interface SearchEntry {
  group: SearchGroup;
  title: string;
  /** Texto secundario visible (curso · módulo, resumen…). */
  context: string;
  /** Texto extra que cuenta para buscar pero no se muestra (etiquetas, descripción). */
  keywords?: string;
  url: string;
}

export interface Segment {
  text: string;
  hit: boolean;
}

export interface SearchResult {
  entry: SearchEntry;
  score: number;
  title: Segment[];
  context: Segment[];
}

/** Minúsculas y sin tildes: «Lección» → «leccion». */
export function normalize(text: string): string {
  return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

export function tokenize(query: string): string[] {
  return normalize(query).split(/\s+/).filter(Boolean);
}

const PAGES: SearchEntry[] = [
  { group: 'Páginas', title: 'Inicio', context: 'Portada', url: '/' },
  { group: 'Páginas', title: 'Cursos', context: 'Todos los cursos de Java backend', url: '/java-backend' },
  { group: 'Páginas', title: 'Proyectos', context: 'Proyectos publicados y en curso', url: '/proyectos' },
  { group: 'Páginas', title: 'Notas', context: 'Artículos y apuntes', url: '/notas' },
  { group: 'Páginas', title: 'Sobre mí', context: 'Presentación y experiencia', url: '/sobre-mi' },
  { group: 'Páginas', title: 'Contacto', context: 'Escríbeme', url: '/contacto' },
];

/** Índice completo construido desde los datos del sitio (sin red). */
export function buildIndex(): SearchEntry[] {
  const entries: SearchEntry[] = [];
  for (const c of COURSES) {
    c.modules.forEach((mod, m) => {
      mod.lessons.forEach((lesson, l) => {
        entries.push({
          group: 'Lecciones',
          title: isEvalTitle(lesson) ? `Evaluación: ${mod.title}` : lesson,
          context: `${c.title} · ${mod.title}`,
          url: lessonPath(c, m, l),
        });
      });
    });
  }
  for (const c of COURSES) {
    entries.push({ group: 'Cursos', title: c.title, context: c.desc, keywords: c.tags.join(' '), url: courseRoute(c) });
  }
  for (const n of NOTES) {
    entries.push({ group: 'Notas', title: n.title, context: n.summary, keywords: [n.category, ...n.tags].join(' '), url: `/notas/${n.slug}` });
  }
  for (const p of PROJECTS) {
    entries.push({ group: 'Proyectos', title: p.title, context: p.summary, keywords: p.stack.join(' '), url: `/proyectos/${p.slug}` });
  }
  entries.push(...PAGES);
  return entries;
}

/** Sugerencias para la consulta vacía: la portada de cada curso. */
export function suggestions(index: SearchEntry[]): SearchResult[] {
  return index
    .filter((e) => e.group === 'Cursos')
    .slice(0, 5)
    .map((entry) => ({ entry, score: 0, title: [{ text: entry.title, hit: false }], context: [{ text: entry.context, hit: false }] }));
}

/**
 * Busca con AND de palabras sobre título + contexto (+ palabras clave), sin distinguir
 * mayúsculas ni tildes. Orden: título que empieza por la consulta > título que la contiene
 * > solo el contexto. Dentro de cada nivel se conserva el orden del índice.
 */
export function search(index: SearchEntry[], query: string, limit = 30): SearchResult[] {
  const tokens = tokenize(query);
  if (!tokens.length) return [];
  const phrase = tokens.join(' ');
  const scored: { entry: SearchEntry; score: number; i: number }[] = [];

  index.forEach((entry, i) => {
    const title = normalize(entry.title);
    const haystack = `${title} ${normalize(entry.context)} ${normalize(entry.keywords ?? '')}`;
    if (!tokens.every((t) => haystack.includes(t))) return;

    let score: number;
    if (title.startsWith(phrase)) score = 400;
    else if (title.includes(phrase)) score = 300;
    else if (tokens.every((t) => title.includes(t))) score = tokens.some((t) => title.startsWith(t)) ? 250 : 200;
    else score = 100 + 10 * tokens.filter((t) => title.includes(t)).length;
    scored.push({ entry, score, i });
  });

  return scored
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .slice(0, limit)
    .map(({ entry, score }) => ({ entry, score, title: highlight(entry.title, tokens), context: highlight(entry.context, tokens) }));
}

/** Parte el texto original en trozos marcando las coincidencias (sin tildes ni mayúsculas). */
export function highlight(text: string, tokens: string[]): Segment[] {
  // Texto normalizado carácter a carácter, con el índice original de cada carácter.
  let norm = '';
  const map: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const n = normalize(text[i]);
    for (let k = 0; k < n.length; k++) {
      norm += n[k];
      map.push(i);
    }
  }
  const hit = new Array<boolean>(text.length).fill(false);
  for (const t of tokens) {
    let from = 0;
    let at: number;
    while ((at = norm.indexOf(t, from)) >= 0) {
      for (let k = at; k < at + t.length; k++) hit[map[k]] = true;
      from = at + t.length;
    }
  }
  const out: Segment[] = [];
  for (let i = 0; i < text.length; i++) {
    const last = out[out.length - 1];
    if (last && last.hit === hit[i]) last.text += text[i];
    else out.push({ text: text[i], hit: hit[i] });
  }
  return out;
}
