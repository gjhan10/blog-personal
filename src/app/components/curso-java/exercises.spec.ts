import { EXERCISES, LESSON_EXERCISES, matchesExpected, normalizeOutput } from './exercises';

describe('ejercicios de Java', () => {
  it('ignora los saltos de línea de Windows y los espacios al final de cada línea', () => {
    expect(normalizeOutput('1  \r\n2\t\r\nFizz \n\n')).toBe('1\n2\nFizz');
    expect(matchesExpected('Hogar: 160 \r\nRopa: 130\n', 'Hogar: 160\nRopa: 130')).toBeTrue();
  });

  it('no da por buena una salida distinta', () => {
    expect(matchesExpected('hogar: 160', 'Hogar: 160')).toBeFalse();
    expect(matchesExpected('1\n2', '1\n2\nFizz')).toBeFalse();
    expect(matchesExpected('1 2', '1\n2')).toBeFalse();
  });

  it('cada ejercicio de una lección existe y su archivo coincide con la clase del código inicial', () => {
    for (const ids of Object.values(LESSON_EXERCISES)) {
      for (const id of ids) {
        const ex = EXERCISES[id];
        expect(ex).withContext(id).toBeDefined();
        const clase = ex.file.replace(/\.java$/, '');
        expect(ex.starter).withContext(id).toContain(`public class ${clase} `);
        expect(ex.solution).withContext(id).toContain(`public class ${clase} `);
        expect(ex.expected.trim().length).withContext(id).toBeGreaterThan(0);
      }
    }
  });
});
