import { Component, computed, input, signal } from '@angular/core';
import { QuizScore } from '../../core/course-progress';
import { SITE } from '../../core/site.config';

/** Nota mínima en cada evaluación para obtener la constancia. */
export const PASS_RATIO = 0.7;

export interface CertStatus {
  passed: number;
  total: number;
  avg: number;
  done: boolean;
}

export function certStatus(evalModules: number[], scores: Record<string, QuizScore>): CertStatus {
  const results = evalModules.map((m) => scores[String(m)]).filter((s): s is QuizScore => !!s && s.total > 0);
  const passed = results.filter((s) => s.correct / s.total >= PASS_RATIO).length;
  const avg = results.length ? Math.round((results.reduce((a, s) => a + s.correct / s.total, 0) / results.length) * 100) : 0;
  return { passed, total: evalModules.length, avg, done: evalModules.length > 0 && passed === evalModules.length };
}

@Component({
  selector: 'app-certificate',
  template: `
    @let st = status();
    <section class="cert" [class.done]="st.done" aria-labelledby="h-cert">
      <h2 id="h-cert">Constancia de estudio</h2>
      @if (st.done) {
        <p>Aprobaste las {{ st.total }} evaluaciones (media {{ st.avg }}%). Escribe tu nombre y descarga tu constancia para compartirla.</p>
        <form class="cert-form" (submit)="$event.preventDefault(); download()">
          <label for="cert-name">Tu nombre</label>
          <div class="cert-row">
            <input id="cert-name" type="text" maxlength="60" autocomplete="name" [value]="name()" (input)="name.set($any($event.target).value)" />
            <button type="submit" class="pf-btn pf-btn--solid" [disabled]="!name().trim()">Descargar (PNG)</button>
          </div>
        </form>
        <p class="cert-note">Es una constancia personal de estudio, no una certificación oficial.</p>
      } @else {
        <p>Aprueba cada evaluación con {{ pct }}% o más para obtenerla. Llevas {{ st.passed }} de {{ st.total }}.</p>
        <div class="cert-bar" aria-hidden="true"><span [style.width.%]="st.total ? (st.passed / st.total) * 100 : 0"></span></div>
      }
    </section>
  `,
  styles: `
    .cert { margin-top: clamp(40px, 6vw, 64px); padding: clamp(20px, 3vw, 28px); border-radius: 20px; background: var(--raised); }
    .cert.done { box-shadow: inset 0 0 0 2px var(--signal); }
    h2 { margin: 0 0 8px; font: 650 1.25rem/1.3 var(--font-display); letter-spacing: -0.02em; }
    p { margin: 0; color: var(--ink-dim); }
    .cert-form { margin-top: 16px; }
    label { display: block; font-size: 0.875rem; font-weight: 600; margin-bottom: 6px; }
    .cert-row { display: flex; flex-wrap: wrap; gap: 10px; }
    input { flex: 1 1 220px; min-height: 44px; padding: 0 14px; border-radius: 12px; border: 1px solid var(--raised-3); background: var(--canvas); color: var(--ink); font: inherit; }
    .cert-note { margin-top: 12px; font-size: 0.85rem; }
    .cert-bar { margin-top: 14px; height: 6px; border-radius: 6px; background: var(--raised-3); overflow: hidden; }
    .cert-bar span { display: block; height: 100%; background: var(--signal); }
  `,
})
export class Certificate {
  readonly courseTitle = input.required<string>();
  readonly evalModules = input.required<number[]>();
  readonly scores = input.required<Record<string, QuizScore>>();
  protected readonly name = signal('');
  protected readonly pct = Math.round(PASS_RATIO * 100);
  protected readonly status = computed(() => certStatus(this.evalModules(), this.scores()));

  protected download(): void {
    const who = this.name().trim();
    if (!who || typeof document === 'undefined') return;
    const W = 1600;
    const H = 1000;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const g = canvas.getContext('2d');
    if (!g) return;
    const font = (w: number, size: number) => `${w} ${size}px Inter, 'Segoe UI', system-ui, sans-serif`;
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, W, H);
    g.fillStyle = '#3558c8';
    g.fillRect(0, 0, W, 14);
    g.strokeStyle = '#e1e4e8';
    g.lineWidth = 2;
    g.strokeRect(60, 70, W - 120, H - 140);
    g.textAlign = 'center';
    g.fillStyle = '#5a6270';
    g.font = font(600, 26);
    g.fillText('CONSTANCIA DE ESTUDIO', W / 2, 190);
    g.fillStyle = '#0f1114';
    g.font = font(700, 76);
    g.fillText(who, W / 2, 360, W - 260);
    g.fillStyle = '#2a2e35';
    g.font = font(400, 34);
    g.fillText('completó el curso', W / 2, 450);
    g.fillStyle = '#3558c8';
    g.font = font(700, 54);
    g.fillText(this.courseTitle(), W / 2, 540, W - 260);
    const st = this.status();
    g.fillStyle = '#2a2e35';
    g.font = font(400, 30);
    g.fillText(`Aprobó las ${st.total} evaluaciones con una media de ${st.avg}%`, W / 2, 620);
    const date = new Intl.DateTimeFormat('es-PE', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
    g.fillText(date, W / 2, 680);
    g.fillStyle = '#5a6270';
    g.font = font(400, 24);
    g.fillText(`Cursos gratuitos de ${SITE.name} · ${SITE.url.replace(/^https?:\/\//, '')}`, W / 2, 820);
    g.fillText('Constancia personal de estudio, no es una certificación oficial.', W / 2, 860);
    const a = document.createElement('a');
    a.download = `constancia-${this.courseTitle().toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
  }
}
