export interface QuizScore {
  correct: number;
  total: number;
}

export interface CourseProgress {
  visited: string[];
  last?: { m: number; l: number };
  /** Mejor resultado de cada evaluación, por índice de módulo. */
  scores?: Record<string, QuizScore>;
  /** Preguntas falladas en el último intento de cada evaluación (por índice de módulo), para repasarlas. */
  missed?: Record<string, string[]>;
}

const key = (courseId: string) => `apuntes:${courseId}`;

const isScore = (v: unknown): v is QuizScore =>
  !!v && typeof v === 'object' && Number.isInteger((v as QuizScore).correct) && Number.isInteger((v as QuizScore).total);

export function loadProgress(courseId: string): CourseProgress {
  try {
    const raw = globalThis.localStorage?.getItem(key(courseId));
    if (!raw) return { visited: [] };
    const parsed = JSON.parse(raw) as Partial<CourseProgress>;
    const progress: CourseProgress = {
      visited: Array.isArray(parsed.visited) ? parsed.visited.filter((v): v is string => typeof v === 'string') : [],
      last: parsed.last && Number.isInteger(parsed.last.m) && Number.isInteger(parsed.last.l) ? parsed.last : undefined,
    };
    if (parsed.scores && typeof parsed.scores === 'object') {
      const scores = Object.fromEntries(Object.entries(parsed.scores).filter(([, v]) => isScore(v)));
      if (Object.keys(scores).length) progress.scores = scores;
    }
    if (parsed.missed && typeof parsed.missed === 'object') {
      const missed = Object.fromEntries(
        Object.entries(parsed.missed)
          .filter(([, v]) => Array.isArray(v))
          .map(([k, v]) => [k, (v as unknown[]).filter((x): x is string => typeof x === 'string')])
          .filter(([, v]) => v.length),
      );
      if (Object.keys(missed).length) progress.missed = missed;
    }
    return progress;
  } catch {
    return { visited: [] };
  }
}

export function saveProgress(courseId: string, progress: CourseProgress): void {
  try {
    globalThis.localStorage?.setItem(key(courseId), JSON.stringify(progress));
  } catch {
    return;
  }
}
