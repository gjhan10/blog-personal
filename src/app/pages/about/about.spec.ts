import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { JOBS, yearsOfExperience } from '../../data/skills.data';
import { About } from './about';

describe('Sobre mí', () => {
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [About], providers: [provideZonelessChangeDetection(), provideRouter([])] }).compileComponents();
    const fixture = TestBed.createComponent(About);
    fixture.detectChanges();
    el = fixture.nativeElement;
  });

  it('tiene un único h1', () => {
    expect(el.querySelectorAll('h1').length).toBe(1);
  });

  it('se lee como una presentación, no como un CV', () => {
    expect(el.querySelectorAll('.main p').length).toBeLessThanOrEqual(12);
    expect(el.querySelectorAll('.chips li').length).toBeLessThanOrEqual(10);
    expect(el.querySelectorAll('.track li').length).toBe(JOBS.length);
    expect(el.querySelector('.track ul')).toBeNull();
  });

  it('calcula los años desde marzo de 2020', () => {
    expect(yearsOfExperience(new Date(2026, 1, 28))).toBe(5);
    expect(yearsOfExperience(new Date(2026, 2, 1))).toBe(6);
  });

  it('no nombra a los clientes del sector bancario', () => {
    expect(el.textContent).not.toMatch(/\b(BCP|BBVA|Interbank|Scotiabank|Banco de)\b/);
  });

  it('no repite los enlaces de contacto que ya están en el footer', () => {
    expect(el.querySelector('a[href^="mailto:"]')).toBeNull();
    expect(el.querySelector('a[href*="linkedin"]')).toBeNull();
    expect(el.querySelector('a[href*="wa.me"]')).toBeNull();
  });
});
