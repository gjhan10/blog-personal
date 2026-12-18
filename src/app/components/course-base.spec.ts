import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { loadProgress, saveProgress } from '../core/course-progress';
import { Microservices } from './microservices/microservices';

describe('CourseBase', () => {
  let harness: RouterTestingHarness;

  beforeEach(async () => {
    localStorage.removeItem('apuntes:microservices');
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([
          { path: 'microservices', component: Microservices },
          { path: 'microservices/:modulo/:leccion', component: Microservices },
        ]),
      ],
    });
    harness = await RouterTestingHarness.create();
  });

  afterEach(() => localStorage.removeItem('apuntes:microservices'));

  it('abre la lección de la URL y calcula la posición incluyendo evaluaciones', async () => {
    const course = await harness.navigateByUrl('/microservices/comunicacion-entre-servicios/apache-kafka-mensajeria', Microservices);
    expect(course.view).toBe('lesson');
    expect(course.activeModule).toBe(1);
    expect(course.activeLessonInModule).toBe(2);
    expect(course.position).toBe(course.modules[0].lessons.length + 3);
    expect(course.totalLessons).toBe(course.modules.reduce((n, m) => n + m.lessons.length, 0));
  });

  it('genera enlaces de lección legibles', async () => {
    const course = await harness.navigateByUrl('/microservices', Microservices);
    expect(course.lessonLink(0, 0)).toBe('/microservices/fundamentos-y-descomposicion/que-son-los-microservicios');
  });

  it('redirige los enlaces antiguos con ?m y ?l a la URL de la lección', async () => {
    await harness.navigateByUrl('/microservices?m=1&l=2');
    await harness.fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe('/microservices/comunicacion-entre-servicios/apache-kafka-mensajeria');
  });

  it('vuelve al inicio del curso ante un enlace antiguo con módulo inexistente', async () => {
    const course = await harness.navigateByUrl('/microservices?m=99&l=0', Microservices);
    await harness.fixture.whenStable();
    expect(course.view).toBe('home');
    expect(TestBed.inject(Router).url).toBe('/microservices');
  });

  it('vuelve al inicio del curso ante una lección inexistente', async () => {
    await harness.navigateByUrl('/microservices/no-existe/tampoco');
    await harness.fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe('/microservices');
  });

  it('reconoce las evaluaciones sin depender de emoji', async () => {
    const course = await harness.navigateByUrl('/microservices', Microservices);
    expect(course.isEvalTitle('Evaluación')).toBeTrue();
    expect(course.isEvalTitle('Bounded Context & DDD')).toBeFalse();
    expect(course.modules.every((m) => m.lessons.some((l) => course.isEvalTitle(l)))).toBeTrue();
  });

  it('al fallar marca la opción elegida y revela la correcta', async () => {
    const course = await harness.navigateByUrl('/microservices', Microservices);
    const box = document.createElement('div');
    box.id = 'qtest';
    box.innerHTML = '<div class="quiz-opt" id="a"></div><div class="quiz-opt" data-correct="true" id="b"></div>';
    document.body.appendChild(box);
    course.answer(box.querySelector('#a'), 'qtest', false);
    expect(box.querySelector('#a')!.classList.contains('wrong')).toBeTrue();
    expect(box.querySelector('#b')!.classList.contains('correct')).toBeTrue();
    course.answer(box.querySelector('#b'), 'qtest', true);
    expect(box.querySelector('#b')!.classList.contains('revealed')).toBeTrue();
    box.remove();
  });

  it('responde aunque la pregunta no tenga un contenedor con id', async () => {
    const course = await harness.navigateByUrl('/microservices', Microservices);
    const box = document.createElement('div');
    box.innerHTML = '<div class="quiz-options"><div class="quiz-opt" id="x"></div><div class="quiz-opt" data-correct="true" id="y"></div></div>';
    document.body.appendChild(box);
    course.answer(box.querySelector('#y'), 'sin-contenedor', true);
    expect(box.querySelector('#y')!.classList.contains('correct')).toBeTrue();
    expect(box.querySelector('#x')!.getAttribute('aria-disabled')).toBe('true');
    box.remove();
  });

  it('con el botón «Comprobar», elegir solo marca la opción y corregir llega al comprobar', async () => {
    const course = await harness.navigateByUrl('/microservices', Microservices);
    const box = document.createElement('div');
    box.className = 'quiz-box';
    box.innerHTML =
      '<div class="quiz-options" id="qc"><div class="quiz-opt" id="ca"></div><div class="quiz-opt" data-correct="true" id="cb"></div></div>' +
      '<button type="button" class="quiz-check" disabled>Comprobar</button>';
    document.body.appendChild(box);
    const check = box.querySelector<HTMLButtonElement>('.quiz-check')!;
    check.addEventListener('click', () => (course as unknown as { check(g: HTMLElement): void }).check(box.querySelector('#qc')!));
    course.answer(box.querySelector('#ca'), 'qc', false);
    expect(box.querySelector('#ca')!.classList.contains('selected')).toBeTrue();
    expect(box.querySelector('#ca')!.classList.contains('wrong')).toBeFalse();
    course.answer(box.querySelector('#cb'), 'qc', true);
    expect(box.querySelector('#ca')!.classList.contains('selected')).toBeFalse();
    expect(check.disabled).toBeFalse();
    check.click();
    expect(box.querySelector('#cb')!.classList.contains('correct')).toBeTrue();
    expect(box.querySelector('.quiz-check')).toBeNull();
    box.remove();
  });

  it('cuenta los aciertos de la evaluación y guarda el mejor resultado', async () => {
    const course = await harness.navigateByUrl('/microservices/fundamentos-y-descomposicion/evaluacion', Microservices);
    await harness.fixture.whenStable();
    expect(course.isCurrentEval).toBeTrue();
    const section = document.createElement('div');
    section.className = 'quiz-section';
    section.innerHTML =
      '<div class="quiz-options" id="q1"><div class="quiz-opt" id="q1a"></div></div>' +
      '<div class="quiz-options" id="q2"><div class="quiz-opt" id="q2a"></div></div>';
    (document.querySelector('.cl-body') ?? document.body).appendChild(section);
    const existing = document.querySelectorAll('.cl-body .quiz-section .quiz-options').length;
    course.answer(section.querySelector('#q1a'), 'q1', true);
    course.answer(section.querySelector('#q2a'), 'q2', false);
    expect(course.quiz.correct).toBe(1);
    expect(course.quiz.answered).toBe(2);
    expect(course.quiz.total).toBe(existing);
    section.remove();
  });

  it('guarda y recupera el progreso de forma segura', () => {
    saveProgress('microservices', { visited: ['0-1', '0-2'], last: { m: 0, l: 2 }, scores: { '0': { correct: 15, total: 20 } } });
    expect(loadProgress('microservices')).toEqual({ visited: ['0-1', '0-2'], last: { m: 0, l: 2 }, scores: { '0': { correct: 15, total: 20 } } });
    localStorage.setItem('apuntes:microservices', '{roto');
    expect(loadProgress('microservices')).toEqual({ visited: [] });
    localStorage.setItem('apuntes:microservices', '{"visited":[],"scores":{"0":"mal"}}');
    expect(loadProgress('microservices').scores).toBeUndefined();
  });
});
