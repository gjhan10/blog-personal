import { afterNextRender, ChangeDetectorRef, DestroyRef, Directive, HostListener, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { combineLatest } from 'rxjs';
import { CourseProgress, loadProgress, saveProgress, QuizScore } from '../core/course-progress';
import { slugify } from '../core/format';
import { Seo } from '../core/seo.service';
import { SITE } from '../core/site.config';
import { Course, CourseModule, courseRoute, findLesson, isEvalTitle, LessonRef, lessonPath, moduleSlug } from '../data/courses.data';

export type { CourseModule } from '../data/courses.data';

/** Nombre corto del curso para los títulos de las lecciones en buscadores. */
const SEO_COURSE_NAME: Record<string, string> = {
  'curso-java': 'Curso de Java',
  springboot: 'Curso de Spring Boot',
  webflux: 'Curso de Spring WebFlux',
  'design-patterns': 'Patrones de diseño en Java',
  microservices: 'Curso de microservicios',
};

/** Identificador estable de una pregunta: el id de la caja o de su grupo de opciones, o su enunciado. */
export function questionId(box: HTMLElement): string {
  return box.id || box.querySelector<HTMLElement>('.quiz-options')?.id || (box.querySelector('.quiz-q')?.textContent ?? '').trim().slice(0, 80);
}

@Directive({ host: { ngSkipHydration: 'true' } })
export abstract class CourseBase implements OnInit {
  abstract readonly data: Course;

  view: 'home' | 'lesson' = 'home';
  activeModule = 0;
  activeLessonInModule = 0;
  expandedModule = 0;
  menuOpen = false;
  visited = new Set<string>();
  last: LessonRef | null = null;
  scores: Record<string, QuizScore> = {};
  missed: Record<string, string[]> = {};
  /** Preguntas falladas en el intento actual. */
  private wrongNow: string[] = [];
  /** Si no es null, la evaluación muestra solo estas preguntas (modo repaso). */
  reviewOnly: string[] | null = null;

  /** Estado de la evaluación abierta. Se reinicia al cambiar de lección o al repetirla. */
  quiz = { answered: 0, correct: 0, total: 0 };
  /** Texto para el anuncio accesible tras responder una pregunta. */
  quizStatus = '';
  /** Al incrementarlo, las plantillas vuelven a crear la lección (sirve para repetir la evaluación). */
  quizRun = 0;

  readonly boundAnswer = (el: EventTarget | null, qId: string, correct: boolean) => this.answer(el, qId, correct);

  protected readonly activatedRoute = inject(ActivatedRoute);
  protected readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly seo = inject(Seo);
  private readonly destroyRef = inject(DestroyRef);
  private browser = false;

  constructor() {
    afterNextRender(() => {
      this.browser = true;
      const saved = loadProgress(this.courseId);
      this.visited = new Set(saved.visited);
      this.last = saved.last ?? null;
      this.scores = saved.scores ?? {};
      this.missed = saved.missed ?? {};
      this.track();
      this.cdr.markForCheck();
    });
  }

  get courseId(): string {
    return this.data.id;
  }

  get route(): string {
    return courseRoute(this.data);
  }

  get title(): string {
    return this.data.title;
  }

  get intro(): string {
    return this.data.intro;
  }

  get completeText(): string {
    return this.data.completeText;
  }

  get modules(): CourseModule[] {
    return this.data.modules;
  }

  ngOnInit(): void {
    combineLatest([this.activatedRoute.paramMap, this.activatedRoute.queryParamMap])
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(([params, query]) => this.applyParams(params, query));
  }

  isEvalTitle(lesson: string): boolean {
    return isEvalTitle(lesson);
  }

  labelFor(_mi: number, lesson: string): string {
    return lesson;
  }

  lessonLink(mi: number, li: number): string {
    return lessonPath(this.data, mi, li);
  }

  get isCurrentEval(): boolean {
    return this.isEvalTitle(this.modules[this.activeModule]?.lessons[this.activeLessonInModule] ?? '');
  }

  get globalLesson(): number {
    if (this.isCurrentEval) return -1;
    return this.modules[this.activeModule].offset + this.activeLessonInModule;
  }

  get totalLessons(): number {
    return this.modules.reduce((sum, m) => sum + m.lessons.length, 0);
  }

  get lessonCount(): number {
    return this.modules.reduce((sum, m) => sum + m.lessons.filter((l) => !this.isEvalTitle(l)).length, 0);
  }

  get evalCount(): number {
    return this.modules.reduce((sum, m) => sum + m.lessons.filter((l) => this.isEvalTitle(l)).length, 0);
  }

  get position(): number {
    return this.modules.slice(0, this.activeModule).reduce((sum, m) => sum + m.lessons.length, 0) + this.activeLessonInModule + 1;
  }

  get currentTitle(): string {
    return this.modules[this.activeModule]?.lessons[this.activeLessonInModule] ?? '';
  }

  get isFirstLesson(): boolean {
    return this.activeModule === 0 && this.activeLessonInModule === 0;
  }

  get isLastLesson(): boolean {
    return this.activeModule === this.modules.length - 1 && this.activeLessonInModule === this.modules[this.activeModule].lessons.length - 1;
  }

  get prevTarget(): LessonRef | null {
    if (this.activeLessonInModule > 0) return { m: this.activeModule, l: this.activeLessonInModule - 1 };
    if (this.activeModule > 0) return { m: this.activeModule - 1, l: this.modules[this.activeModule - 1].lessons.length - 1 };
    return null;
  }

  get nextTarget(): LessonRef | null {
    if (this.activeLessonInModule < this.modules[this.activeModule].lessons.length - 1) return { m: this.activeModule, l: this.activeLessonInModule + 1 };
    if (this.activeModule < this.modules.length - 1) return { m: this.activeModule + 1, l: 0 };
    return null;
  }

  titleAt(target: LessonRef | null): string {
    return target ? this.modules[target.m].lessons[target.l] : '';
  }

  isDone(mi: number, li: number): boolean {
    return this.visited.has(`${mi}-${li}`) && !(mi === this.activeModule && li === this.activeLessonInModule && this.view === 'lesson');
  }

  visitedIn(mi: number): number {
    return this.modules[mi].lessons.filter((_, li) => this.visited.has(`${mi}-${li}`)).length;
  }

  get visitedCount(): number {
    return this.visited.size;
  }

  goHome(): void {
    this.router.navigateByUrl(this.route);
  }

  goBack(): void {
    this.router.navigate(['/java-backend'], { fragment: 'cursos' });
  }

  startModule(mi: number): void {
    this.goToLesson(mi, 0);
  }

  resume(): void {
    const t = this.last ?? { m: 0, l: 0 };
    this.goToLesson(t.m, t.l);
  }

  goToLesson(mi: number, li: number, replaceUrl = false): void {
    this.router.navigateByUrl(this.lessonLink(mi, li), { replaceUrl });
  }

  toggleModule(mi: number): void {
    this.expandedModule = this.expandedModule === mi ? -1 : mi;
  }

  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
  }

  prevLesson(): void {
    const t = this.prevTarget;
    if (t) this.goToLesson(t.m, t.l);
  }

  nextLesson(): void {
    const t = this.nextTarget;
    if (t) this.goToLesson(t.m, t.l);
  }

  /** Repite la evaluación solo con las preguntas falladas en el último intento. */
  reviewMissed(): void {
    const ids = this.missed[String(this.activeModule)];
    if (!ids?.length) return;
    this.resetQuiz();
    this.reviewOnly = [...ids];
    this.quizRun++;
    this.onLessonChange();
    this.prepareQuiz();
  }

  get missedHere(): number {
    return this.missed[String(this.activeModule)]?.length ?? 0;
  }

  retryQuiz(): void {
    this.resetQuiz();
    this.reviewOnly = null;
    this.quizRun++;
    this.onLessonChange();
    this.prepareQuiz();
  }

  protected onLessonChange(): void {
    return;
  }

  private applyParams(params: ParamMap, query: ParamMap): void {
    this.menuOpen = false;

    if (params.has('modulo')) {
      const ref = findLesson(this.data, params.get('modulo') ?? '', params.get('leccion') ?? '');
      if (!ref) {
        this.router.navigateByUrl(this.route, { replaceUrl: true });
        return;
      }
      // Si llegó por el nombre antiguo del módulo, se cambia a la URL actual.
      if (params.get('modulo') !== moduleSlug(this.data.modules[ref.m]) || params.get('leccion') !== slugify(this.data.modules[ref.m].lessons[ref.l])) {
        this.goToLesson(ref.m, ref.l, true);
        return;
      }
      this.openLesson(ref);
    } else {
      // Enlaces antiguos con ?m=1&l=2: se redirigen a la URL de la lección.
      const legacy = this.legacyRef(query);
      if (legacy) {
        this.goToLesson(legacy.m, legacy.l, true);
        return;
      }
      if (query.has('m') || query.has('l')) {
        this.router.navigateByUrl(this.route, { replaceUrl: true });
      }
      this.view = 'home';
    }

    this.updateSeo();
    this.cdr.markForCheck();
  }

  private legacyRef(query: ParamMap): LessonRef | null {
    if (!query.has('m') || !query.has('l')) return null;
    const m = Number(query.get('m'));
    const l = Number(query.get('l'));
    const valid = Number.isInteger(m) && Number.isInteger(l) && m >= 0 && m < this.modules.length && l >= 0 && l < this.modules[m].lessons.length;
    return valid ? { m, l } : null;
  }

  private openLesson({ m, l }: LessonRef): void {
    const changed = this.view !== 'lesson' || this.activeModule !== m || this.activeLessonInModule !== l;
    this.activeModule = m;
    this.activeLessonInModule = l;
    this.expandedModule = m;
    this.view = 'lesson';
    if (changed) {
      this.resetQuiz();
      this.reviewOnly = null;
    }
    this.track();
    this.onLessonChange();
    if (changed) this.prepareQuiz();
  }

  /**
   * Prepara las preguntas de la lección ya pintada:
   * - mezcla las opciones (la respuesta correcta no queda siempre en la misma letra),
   * - numera «Pregunta X de N» dentro de cada evaluación,
   * - convierte cada grupo en un radiogroup con un botón «Comprobar».
   */
  private prepareQuiz(): void {
    if (typeof document === 'undefined') return;
    setTimeout(() => {
      const groups = document.querySelectorAll<HTMLElement>('.cl-body .quiz-options');
      groups.forEach((group) => {
        if (group.dataset['ready']) return;
        group.dataset['ready'] = '1';
        const opts = Array.from(group.children).filter((c): c is HTMLElement => c.classList.contains('quiz-opt'));
        for (let i = opts.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [opts[i], opts[j]] = [opts[j], opts[i]];
        }
        opts.forEach((o, i) => {
          group.appendChild(o);
          const letter = o.querySelector('.quiz-letter');
          if (letter) letter.textContent = String.fromCharCode(65 + i);
          o.setAttribute('role', 'radio');
          o.setAttribute('aria-checked', 'false');
        });
        group.setAttribute('role', 'radiogroup');
        const q = group.closest('.quiz-box')?.querySelector('.quiz-q');
        if (q) {
          q.id ||= 'q-' + Math.random().toString(36).slice(2, 9);
          group.setAttribute('aria-labelledby', q.id);
        }
        const check = document.createElement('button');
        check.type = 'button';
        check.className = 'quiz-check';
        check.textContent = 'Comprobar';
        check.disabled = true;
        check.addEventListener('click', () => this.check(group));
        group.insertAdjacentElement('afterend', check);
      });
      const only = this.isCurrentEval ? this.reviewOnly : null;
      document.querySelectorAll<HTMLElement>('.cl-body .quiz-section').forEach((section) => {
        const boxes = Array.from(section.querySelectorAll<HTMLElement>('.quiz-box'));
        boxes.forEach((b) => (b.hidden = !!only && !only.includes(questionId(b))));
        const visible = boxes.filter((b) => !b.hidden);
        visible.forEach((b, i) => {
          const l = b.querySelector('.quiz-label');
          if (l) l.textContent = `${only ? 'Repaso · ' : ''}Pregunta ${i + 1} de ${visible.length}`;
        });
      });
      if (this.isCurrentEval) {
        this.quiz = { ...this.quiz, total: this.visibleQuizGroups().length };
        this.cdr.markForCheck();
      }
    });
  }

  private updateSeo(): void {
    const crumbs = [
      { name: 'Cursos', path: 'java-backend' },
      { name: this.title, path: this.courseId },
    ];
    if (this.view === 'home') {
      const path = this.courseId;
      this.seo.set({
        title: this.title,
        description: this.data.intro,
        path,
        image: `og/${this.courseId}.png`,
        jsonLd: [
          {
            '@type': 'Course',
            name: this.title,
            description: this.data.intro,
            url: this.seo.url(path),
            inLanguage: 'es',
            isAccessibleForFree: true,
            educationalLevel: this.data.level,
            coursePrerequisites: this.data.requires,
            keywords: this.data.tags.join(', '),
            provider: { '@type': 'Person', name: SITE.name, url: this.seo.url('sobre-mi') },
            hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online', courseWorkload: `${this.lessonCount} lecciones` },
            syllabusSections: this.modules.map((m) => ({ '@type': 'Syllabus', name: m.title, description: m.desc })),
          },
          this.seo.breadcrumbs(crumbs),
        ],
      });
      return;
    }

    const mod = this.modules[this.activeModule];
    const path = this.lessonLink(this.activeModule, this.activeLessonInModule).slice(1);
    const lesson = this.currentTitle;
    const description = this.isCurrentEval
      ? `Evaluación del módulo ${mod.title} del curso ${this.title}: preguntas con respuesta explicada. ${mod.desc}`
      : `${lesson}: lección del módulo ${mod.title} del curso ${this.title}. ${mod.desc}`;
    const name = this.isCurrentEval ? `Evaluación: ${mod.title}` : lesson;
    this.seo.set({
      title: `${name} · ${SEO_COURSE_NAME[this.courseId] ?? this.title}`,
      brand: false,
      description,
      path,
      type: 'article',
      image: `og/${this.courseId}.png`,
      jsonLd: [
        {
          '@type': 'LearningResource',
          name,
          description,
          url: this.seo.url(path),
          inLanguage: 'es',
          isAccessibleForFree: true,
          learningResourceType: this.isCurrentEval ? 'Quiz' : 'Lesson',
          author: { '@type': 'Person', name: SITE.name, url: this.seo.url('sobre-mi') },
          isPartOf: { '@type': 'Course', name: this.title, url: this.seo.url(this.courseId) },
        },
        this.seo.breadcrumbs([...crumbs, { name: mod.title, path: this.lessonLink(this.activeModule, 0).slice(1) }, { name, path }]),
      ],
    });
  }

  private track(): void {
    if (!this.browser || this.view !== 'lesson') return;
    this.visited.add(`${this.activeModule}-${this.activeLessonInModule}`);
    this.last = { m: this.activeModule, l: this.activeLessonInModule };
    this.persist();
  }

  private persist(): void {
    const progress: CourseProgress = { visited: [...this.visited], last: this.last ?? undefined, scores: this.scores, missed: this.missed };
    saveProgress(this.courseId, progress);
  }

  private visibleQuizGroups(): HTMLElement[] {
    return Array.from(document.querySelectorAll<HTMLElement>('.cl-body .quiz-section .quiz-options')).filter((g) => !g.closest<HTMLElement>('.quiz-box')?.hidden);
  }

  private resetQuiz(): void {
    this.wrongNow = [];
    this.quiz = { answered: 0, correct: 0, total: 0 };
    this.quizStatus = '';
  }

  /** Primer paso: marcar una opción. Se puede cambiar hasta pulsar «Comprobar». */
  answer(el: EventTarget | null, qId: string, correct: boolean): void {
    const clicked = el as HTMLElement | null;
    const group = clicked?.closest<HTMLElement>('.quiz-options');
    const check = group?.nextElementSibling;
    if (!clicked || !group || !(check instanceof HTMLButtonElement) || !check.classList.contains('quiz-check')) {
      this.reveal(clicked, qId, correct);
      return;
    }
    if (group.dataset['answered']) return;
    group.querySelectorAll<HTMLElement>('.quiz-opt').forEach((o) => {
      o.classList.remove('selected');
      o.setAttribute('aria-checked', 'false');
    });
    clicked.classList.add('selected');
    clicked.setAttribute('aria-checked', 'true');
    this.pending.set(group, { el: clicked, qId, correct });
    check.disabled = false;
  }

  private readonly pending = new WeakMap<HTMLElement, { el: HTMLElement; qId: string; correct: boolean }>();

  private check(group: HTMLElement): void {
    const choice = this.pending.get(group);
    if (!choice) return;
    const btn = group.nextElementSibling;
    if (btn instanceof HTMLButtonElement) btn.remove();
    this.reveal(choice.el, choice.qId, choice.correct);
    group.dataset['answered'] = '1';
    choice.el.classList.remove('selected');
    choice.el.focus();
  }

  /** Segundo paso: corregir y mostrar la explicación. */
  private reveal(el: EventTarget | null, qId: string, correct: boolean): void {
    const clicked = el as HTMLElement | null;
    // Algunas evaluaciones no tienen contenedor con id: se usa el grupo de opciones más cercano.
    const container = document.getElementById(qId) ?? clicked?.closest<HTMLElement>('.quiz-options, .quiz-box') ?? null;
    if (!container || container.dataset['answered']) return;
    container.dataset['answered'] = '1';
    container.classList.add('answered');
    container.querySelectorAll<HTMLElement>('.quiz-opt').forEach((o) => {
      o.style.pointerEvents = 'none';
      o.setAttribute('aria-disabled', 'true');
    });
    clicked?.classList.add(correct ? 'correct' : 'wrong');
    if (!correct) container.querySelectorAll<HTMLElement>('.quiz-opt[data-correct="true"]').forEach((o) => o.classList.add('correct', 'revealed'));
    const fb = document.getElementById(qId + (correct ? '-ok' : '-fail'));
    if (fb) {
      fb.classList.add('show');
      fb.style.display = 'block';
    }
    const box = clicked?.closest<HTMLElement>('.quiz-box');
    if (!correct && box) this.wrongNow.push(questionId(box));
    this.score(correct, fb?.textContent?.trim() ?? '');
  }

  private score(correct: boolean, feedback: string): void {
    if (!this.isCurrentEval) return;
    const total = this.visibleQuizGroups().length;
    this.quiz = { answered: this.quiz.answered + 1, correct: this.quiz.correct + (correct ? 1 : 0), total };
    const head = correct ? 'Respuesta correcta.' : 'Respuesta incorrecta.';
    const stripped = feedback.replace(/^(Correcto|Incorrecto)\s*[—-]\s*/, '').replace(/^[✓✗]\s*/, '');
    const body = stripped.charAt(0).toUpperCase() + stripped.slice(1);
    this.quizStatus = `${head} ${body}`.trim();
    if (total > 0 && this.quiz.answered === total) {
      const key = String(this.activeModule);
      if (this.reviewOnly) {
        // Repaso: no cambia la mejor nota; quedan pendientes solo las que se vuelven a fallar.
        this.missed = { ...this.missed, [key]: [...this.wrongNow] };
        this.quizStatus = `Terminaste el repaso: ${this.quiz.correct} de ${total} correctas.`;
      } else {
        const prev = this.scores[key];
        if (!prev || this.quiz.correct > prev.correct) this.scores = { ...this.scores, [key]: { correct: this.quiz.correct, total } };
        this.missed = { ...this.missed, [key]: [...this.wrongNow] };
        this.quizStatus = `Terminaste la evaluación: ${this.quiz.correct} de ${total} correctas.`;
      }
      if (!this.missed[key].length) {
        const { [key]: _, ...rest } = this.missed;
        this.missed = rest;
      }
      if (this.browser) this.persist();
    }
    this.cdr.markForCheck();
  }

  @HostListener('keydown', ['$event'])
  protected onKeydown(event: KeyboardEvent): void {
    const target = event.target as HTMLElement | null;
    if (target?.classList.contains('quiz-opt') && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      target.click();
    }
    if (event.key === 'Escape' && this.menuOpen) {
      this.menuOpen = false;
    }
  }
}
