import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Note, notesForCourse } from '../../data/notes.data';
import { Certificate } from '../../shared/certificate/certificate';
import { Flow, FlowStep } from '../../shared/flow/flow';
import { Follow } from '../../shared/follow/follow';
import { Icon } from '../../shared/icon/icon';
import { CourseBase } from '../course-base';

@Component({
  selector: 'app-course-layout',
  imports: [RouterLink, Certificate, Flow, Follow, Icon],
  templateUrl: './course-layout.html',
  styleUrl: './course-layout.scss',
})
export class CourseLayout {
  readonly c = input.required<CourseBase>();

  // Métodos y no `computed`: el curso guarda su estado en campos normales (progreso, notas), que no son signals.
  protected moduleSteps(): FlowStep[] {
    const c = this.c();
    return c.modules.map((m, mi) => {
      const lessons = m.lessons.filter((l) => !c.isEvalTitle(l)).length;
      const hasEval = m.lessons.some((l) => c.isEvalTitle(l));
      const score = c.scores[String(mi)];
      const result = score ? `. Tu evaluación: ${score.correct} de ${score.total}` : '';
      return {
        name: m.title,
        body: m.desc,
        meta: `${lessons} ${lessons === 1 ? 'lección' : 'lecciones'}${hasEval ? ' y evaluación' : ''}${result}`,
        href: c.lessonLink(mi, 0),
        badge: m.badge,
      };
    });
  }

  protected evalModules(): number[] {
    const c = this.c();
    return c.modules.map((m, i) => (m.lessons.some((l) => c.isEvalTitle(l)) ? i : -1)).filter((i) => i >= 0);
  }

  protected related(): Note[] {
    const c = this.c();
    return notesForCourse(c.courseId, c.activeModule);
  }

  protected progressPct(): number {
    const c = this.c();
    return Math.round((c.visitedCount / c.totalLessons) * 100);
  }
}
