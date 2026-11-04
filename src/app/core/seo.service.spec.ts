import { provideZonelessChangeDetection } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { Seo } from './seo.service';
import { SITE } from './site.config';

describe('Seo', () => {
  let seo: Seo;
  let doc: Document;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
    seo = TestBed.inject(Seo);
    doc = TestBed.inject(DOCUMENT);
  });

  afterEach(() => doc.getElementById('ld-json')?.remove());

  it('usa URLs canónicas con barra final, como las sirve GitHub Pages', () => {
    expect(seo.url()).toBe(`${SITE.url}/`);
    expect(seo.url('notas/mi-nota')).toBe(`${SITE.url}/notas/mi-nota/`);
    expect(seo.url('/notas/')).toBe(`${SITE.url}/notas/`);
    seo.set({ title: 'Prueba', description: 'Descripción', path: 'notas' });
    expect(doc.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')!.href).toBe(`${SITE.url}/notas/`);
  });

  it('publica una imagen para redes y datos estructurados sin permitir cerrar el script', () => {
    seo.set({ title: 'Prueba', description: 'x', jsonLd: { '@type': 'Thing', name: '</script><b>' } });
    expect(doc.head.querySelector('meta[property="og:image"]')!.getAttribute('content')).toBe(`${SITE.url}/og/default.png`);
    const script = doc.getElementById('ld-json')!;
    expect(script.textContent).not.toContain('</script>');
    expect(JSON.parse(script.textContent!)).toEqual({ '@context': 'https://schema.org', '@type': 'Thing', name: '</script><b>' });
  });

  it('reemplaza los datos estructurados al cambiar de página', () => {
    seo.set({ title: 'A', description: 'a', jsonLd: [{ '@type': 'Thing' }, { '@type': 'Person' }] });
    seo.set({ title: 'B', description: 'b' });
    expect(doc.querySelectorAll('#ld-json').length).toBe(0);
  });
});
