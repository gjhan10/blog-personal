import { afterNextRender, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { loadProgress } from '../../core/course-progress';
import { COURSES, courseRoute, isEvalTitle, lessonPath } from '../../data/courses.data';

export interface CourseSummary {
  id: string;
  title: string;
  href: string;
  seen: number;
  total: number;
  pct: number;
  /** Evaluaciones hechas y su media de aciertos. */
  evalsDone: number;
  evalsTotal: number;
  avg: number | null;
  next: { title: string; href: string } | null;
}

/** Calcula el resumen de progreso de cada curso a partir de lo guardado en el navegador. */
export function summarize(): CourseSummary[] {
  return COURSES.map((c) => {
    const p = loadProgress(c.id);
    const total = c.modules.reduce((n, m) => n + m.lessons.length, 0);
    const valid = p.visited.filter((k) => {
      const [m, l] = k.split('-').map(Number);
      return c.modules[m]?.lessons[l] !== undefined;
    });
    const scores = Object.entries(p.scores ?? {}).filter(([m]) => c.modules[Number(m)]);
    const evalsTotal = c.modules.filter((m) => m.lessons.some(isEvalTitle)).length;
    const sum = scores.reduce((a, [, s]) => a + s.correct / s.total, 0);
    const last = p.last && c.modules[p.last.m]?.lessons[p.last.l] !== undefined ? p.last : null;
    return {
      id: c.id,
      title: c.title,
      href: courseRoute(c),
      seen: valid.length,
      total,
      pct: Math.round((valid.length / total) * 100),
      evalsDone: scores.length,
      evalsTotal,
      avg: scores.length ? Math.round((sum / scores.length) * 100) : null,
      next: last ? { title: c.modules[last.m].lessons[last.l], href: lessonPath(c, last.m, last.l) } : null,
    };
  }).filter((s) => s.seen > 0);
}

@Component({
  selector: 'app-learning-progress',
  imports: [RouterLink],
  template: `
    @if (items().length) {
      <section class="lp" aria-labelledby="h-lp">
        <div class="lp-head">
          <h2 id="h-lp" class="pf-h">Tu aprendizaje</h2>
          <p>Guardado solo en este navegador, sin cuenta.</p>
        </div>
        <ul class="lp-list">
          @for (s of items(); track s.id) {
            <li class="lp-card">
              <div class="lp-top">
                <a class="lp-title" [routerLink]="s.href">{{ s.title }}</a>
                <span class="lp-pct">{{ s.pct }}%</span>
              </div>
              <div class="lp-bar" role="progressbar" [attr.aria-label]="'Progreso en ' + s.title" aria-valuemin="0" [attr.aria-valuemax]="s.total" [attr.aria-valuenow]="s.seen">
                <span [style.width.%]="s.pct"></span>
              </div>
              <p class="lp-meta">
                {{ s.seen }} de {{ s.total }} lecciones · {{ s.evalsDone }} de {{ s.evalsTotal }} evaluaciones
                @if (s.avg !== null) { · media {{ s.avg }}% }
              </p>
              @if (s.next) {
                <a class="lp-next" [routerLink]="s.next.href">Continuar: {{ s.next.title }} →</a>
              }
            </li>
          }
        </ul>
      </section>
    }
  `,
  styles: `
    .lp { margin-top: clamp(40px, 6vw, 72px); }
    .lp-head { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 16px; margin-bottom: 20px; }
    .lp-head p { margin: 0; color: var(--ink-dim); font-size: 0.95rem; }
    .lp-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 12px; grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr)); }
    .lp-card { padding: 18px 20px; border-radius: 16px; background: var(--raised); display: grid; gap: 10px; }
    .lp-top { display: flex; justify-content: space-between; gap: 12px; align-items: baseline; }
    .lp-title { font-weight: 600; text-decoration: none; }
    .lp-title:hover { color: var(--signal); }
    .lp-pct { font-variant-numeric: tabular-nums; font-weight: 600; color: var(--signal); }
    .lp-bar { height: 6px; border-radius: 6px; background: var(--raised-3); overflow: hidden; }
    .lp-bar span { display: block; height: 100%; border-radius: 6px; background: var(--signal); }
    .lp-meta { margin: 0; font-size: 0.875rem; color: var(--ink-dim); }
    .lp-next { font-size: 0.9rem; font-weight: 600; color: var(--signal); text-decoration: none; }
    .lp-next:hover { text-decoration: underline; }
  `,
})
export class LearningProgress {
  protected readonly items = signal<CourseSummary[]>([]);

  constructor() {
    // El progreso vive en localStorage: solo existe en el navegador, nunca en el prerender.
    afterNextRender(() => this.items.set(summarize()));
  }
}
