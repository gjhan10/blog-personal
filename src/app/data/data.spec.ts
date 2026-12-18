import { allLessons, COURSES, COURSE_TOTALS, courseStats, findLesson, isEvalTitle, lessonPath, moduleSlug } from './courses.data';
import { NOTES } from './notes.data';
import { PROJECTS } from './projects.data';

describe('contenido', () => {
  it('los slugs de proyectos y notas son únicos', () => {
    expect(new Set(PROJECTS.map((p) => p.slug)).size).toBe(PROJECTS.length);
    expect(new Set(NOTES.map((n) => n.slug)).size).toBe(NOTES.length);
  });

  it('los proyectos planificados no declaran funcionalidades terminadas más allá de la documentación', () => {
    for (const p of PROJECTS.filter((x) => x.status === 'Planificado')) {
      expect(p.works.length).toBe(1);
      expect(p.pending.length).toBeGreaterThan(0);
    }
  });

  it('no quedan enlaces de plantilla', () => {
    const all = JSON.stringify(PROJECTS);
    expect(all).not.toContain('yourname');
    expect(all).not.toContain('#"');
  });

  it('las notas tienen fecha, resumen y contenido, y vienen ordenadas de más reciente a más antigua', () => {
    for (const n of NOTES) {
      expect(n.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(n.summary.length).toBeGreaterThan(10);
      expect(n.body.length).toBeGreaterThan(0);
    }
    const dates = NOTES.map((n) => n.date);
    expect([...dates].sort().reverse()).toEqual(dates);
  });

  it('los totales de cursos salen de los datos', () => {
    expect(COURSE_TOTALS.courses).toBe(COURSES.length);
    expect(COURSE_TOTALS.lessons).toBe(COURSES.reduce((n, c) => n + courseStats(c).lessons, 0));
    expect(COURSE_TOTALS.lessons).toBe(206);
  });

  it('los enlaces con el nombre antiguo del módulo de Java moderno siguen resolviendo', () => {
    const java = COURSES.find((c) => c.id === 'curso-java')!;
    expect(findLesson(java, 'java-9-24', 'records-java-16')).toEqual(findLesson(java, 'java-moderno', 'records-java-16'));
    expect(findLesson(java, 'java-moderno', 'java-25-lts')).not.toBeNull();
  });

  it('las lecciones renombradas siguen abriendo con su URL antigua', () => {
    const java = COURSES.find((c) => c.id === 'curso-java')!;
    const sb = COURSES.find((c) => c.id === 'springboot')!;
    expect(findLesson(java, 'java-moderno', 'text-blocks-templates')).toEqual(findLesson(java, 'java-moderno', 'text-blocks-y-formatted'));
    expect(findLesson(sb, moduleSlug(sb.modules[3]), 'pagination-sorting')).not.toBeNull();
  });

  it('cada lección tiene una URL única que se puede resolver de vuelta', () => {
    for (const c of COURSES) {
      const paths = allLessons(c).map(({ m, l }) => lessonPath(c, m, l));
      expect(new Set(paths).size).withContext(c.id).toBe(paths.length);
      for (const [i, ref] of allLessons(c).entries()) {
        const [, , mod, lesson] = paths[i].split('/');
        expect(findLesson(c, mod, lesson)).withContext(paths[i]).toEqual(ref);
      }
    }
  });

  it('los rangos de lecciones de cada módulo no se solapan', () => {
    for (const c of COURSES) {
      c.modules.slice(1).forEach((m, i) => {
        const prev = c.modules[i];
        const prevLessons = prev.lessons.filter((l) => !isEvalTitle(l)).length;
        expect(m.offset).withContext(`${c.id} ${m.badge}`).toBeGreaterThanOrEqual(prev.offset + prevLessons);
      });
    }
  });

  it('las notas relacionadas apuntan a un curso y módulo existentes', () => {
    for (const n of NOTES.filter((x) => x.course)) {
      const c = COURSES.find((x) => x.id === n.course!.id);
      expect(c).withContext(n.slug).toBeDefined();
      expect(c!.modules[n.course!.module]).withContext(n.slug).toBeDefined();
    }
  });
});
