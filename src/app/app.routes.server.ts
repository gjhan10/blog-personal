import { RenderMode, ServerRoute } from '@angular/ssr';
import { slugify } from './core/format';
import { allLessons, COURSES, moduleSlug } from './data/courses.data';
import { NOTES } from './data/notes.data';
import { PROJECTS } from './data/projects.data';

// Una página estática por lección, para que cada una sea indexable con su propio título y contenido.
const lessonRoutes: ServerRoute[] = COURSES.map((c) => ({
  path: `${c.id}/:modulo/:leccion`,
  renderMode: RenderMode.Prerender,
  getPrerenderParams: async () =>
    allLessons(c).map(({ m, l }) => ({ modulo: moduleSlug(c.modules[m]), leccion: slugify(c.modules[m].lessons[l]) })),
}));

export const serverRoutes: ServerRoute[] = [
  { path: 'proyectos/:slug', renderMode: RenderMode.Prerender, getPrerenderParams: async () => PROJECTS.map((p) => ({ slug: p.slug })) },
  { path: 'notas/:slug', renderMode: RenderMode.Prerender, getPrerenderParams: async () => NOTES.map((n) => ({ slug: n.slug })) },
  ...lessonRoutes,
  { path: '**', renderMode: RenderMode.Prerender },
];
