import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Seo } from '../../core/seo.service';
import { SITE } from '../../core/site.config';
import { COURSES, COURSE_TOTALS, courseRoute, courseStats } from '../../data/courses.data';
import { Flow, FlowStep } from '../../shared/flow/flow';

@Component({
  selector: 'app-courses',
  imports: [RouterLink, Flow],
  template: `
    <div class="pf-container pf-page">
      <div class="pf-split">
        <aside class="pf-side" aria-label="Resumen de los cursos">
          <h1 class="pf-side-title">Cursos</h1>
          <dl class="pf-facts">
            <div><dt>Rutas</dt><dd>{{ totals.courses }}</dd></div>
            <div><dt>Módulos</dt><dd>{{ totals.modules }}</dd></div>
            <div><dt>Lecciones</dt><dd>{{ totals.lessons }}</dd></div>
            <div><dt>Acceso</dt><dd>Gratis y sin registro. El progreso se guarda en tu navegador</dd></div>
            <div><dt>Código ejecutable</dt><dd>En la ruta de Java: salida real de OpenJDK 21 y compilación en línea si modificas el código</dd></div>
          </dl>
          <div class="actions"><a class="pf-btn pf-btn--quiet" routerLink="/proyectos/apuntes-java-backend">Cómo está hecho</a></div>
        </aside>

        <div>
          <p class="pf-statement">Cursos de Java backend: del lenguaje a la arquitectura distribuida, con código y evaluaciones.</p>

          <section class="pf-section" id="cursos" aria-labelledby="h-rutas">
            <h2 id="h-rutas" class="pf-h">Rutas</h2>
            <p class="pf-lead">Ordenadas del lenguaje al framework y de ahí a la arquitectura. Si estás comenzando, empieza por Java.</p>
            <app-flow [steps]="routes" label="Rutas de estudio, en orden" />
          </section>

          <section class="pf-section" aria-labelledby="h-uso">
            <h2 id="h-uso" class="pf-h">Cómo estudiar un módulo</h2>
            <app-flow [steps]="howTo" label="Pasos para estudiar un módulo" />
          </section>
        </div>
      </div>
    </div>
  `,
  styles: `.actions { margin-top: 32px; }`,
})
export class Courses {
  protected readonly totals = COURSE_TOTALS;

  protected readonly howTo: FlowStep[] = [
    { name: 'Elige una ruta', body: 'Cada ficha indica el nivel y lo que conviene saber antes.' },
    { name: 'Lee las lecciones', body: 'Cada lección trae ejemplos de código. En la ruta de Java puedes editarlos y ejecutarlos con el botón «Ejecutar».' },
    { name: 'Haz la evaluación', body: 'Al final de cada módulo hay preguntas con la respuesta explicada y tu resultado.' },
  ];

  protected readonly routes: FlowStep[] = COURSES.map((c) => {
    const s = courseStats(c);
    return {
      name: c.title,
      body: c.desc,
      meta: `${s.modules} módulos, ${s.lessons} lecciones. ${c.level}. Requisitos: ${c.requires}`,
      href: courseRoute(c),
      badge: c.badge,
    };
  });

  constructor() {
    const seo = inject(Seo);
    seo.set({
      title: 'Cursos de Java backend gratis',
      description: `${COURSE_TOTALS.lessons} lecciones gratuitas de Java, Spring Boot, WebFlux, patrones de diseño y microservicios, con código ejecutable y evaluaciones por módulo.`,
      path: 'java-backend',
      jsonLd: [
        {
          '@type': 'ItemList',
          name: 'Cursos de Java backend',
          itemListElement: COURSES.map((c, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            item: {
              '@type': 'Course',
              name: c.title,
              description: c.desc,
              url: seo.url(c.id),
              isAccessibleForFree: true,
              inLanguage: 'es',
              provider: { '@type': 'Person', name: SITE.name, url: seo.url('sobre-mi') },
            },
          })),
        },
        seo.breadcrumbs([{ name: 'Cursos', path: 'java-backend' }]),
      ],
    });
  }
}
