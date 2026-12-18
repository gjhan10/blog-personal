import { buildIndex, highlight, normalize, search, SearchEntry, suggestions } from './search-index';

describe('Búsqueda del sitio', () => {
  const index = buildIndex();

  it('normaliza mayúsculas y tildes', () => {
    expect(normalize('Lección Évaluación')).toBe('leccion evaluacion');
  });

  it('«java 25» encuentra la lección de Java 25 (AND de palabras)', () => {
    const results = search(index, 'java 25');
    const lesson = results.find((r) => r.entry.group === 'Lecciones' && r.entry.title.includes('Java 25'));
    expect(lesson).toBeTruthy();
    expect(lesson!.entry.url).toMatch(/^\/curso-java\//);
  });

  it('no distingue tildes: «leccion» coincide con «lección» y la resalta', () => {
    const entries: SearchEntry[] = [{ group: 'Lecciones', title: 'Primera lección', context: 'Curso', url: '/x' }];
    const [r] = search(entries, 'leccion');
    expect(r).toBeTruthy();
    expect(r.title.filter((s) => s.hit).map((s) => s.text).join('')).toBe('lección');
  });

  it('ordena: prefijo del título > título contiene > solo contexto', () => {
    const entries: SearchEntry[] = [
      { group: 'Notas', title: 'Algo distinto', context: 'Habla de streams', url: '/c' },
      { group: 'Notas', title: 'Usando streams', context: '', url: '/b' },
      { group: 'Notas', title: 'Streams en Java', context: '', url: '/a' },
    ];
    expect(search(entries, 'streams').map((r) => r.entry.url)).toEqual(['/a', '/b', '/c']);
  });

  it('exige todas las palabras', () => {
    const entries: SearchEntry[] = [{ group: 'Páginas', title: 'Contacto', context: 'Escríbeme', url: '/contacto' }];
    expect(search(entries, 'contacto java').length).toBe(0);
  });

  it('las evaluaciones llevan el nombre del módulo', () => {
    expect(index.some((e) => e.title === 'Evaluación')).toBeFalse();
    expect(index.some((e) => e.title.startsWith('Evaluación: '))).toBeTrue();
  });

  it('sugiere las cinco portadas de curso con la consulta vacía', () => {
    expect(suggestions(index).length).toBe(5);
    expect(search(index, '   ').length).toBe(0);
  });

  it('resalta sin romper el texto original', () => {
    const segs = highlight('Introducción a Java', ['introduccion']);
    expect(segs.map((s) => s.text).join('')).toBe('Introducción a Java');
    expect(segs[0]).toEqual({ text: 'Introducción', hit: true });
  });
});
