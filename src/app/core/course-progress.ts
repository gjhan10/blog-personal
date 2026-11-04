export interface QuizScore {
  correct: number;
  total: number;
}

export interface CourseProgress {
  visited: string[];
  last?: { m: number; l: number };
  /** Mejor resultado de cada evaluación, por índice de módulo. */
  scores?: Record<string, QuizScore>;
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
