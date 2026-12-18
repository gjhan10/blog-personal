import { DOCUMENT } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { Seo } from '../../core/seo.service';

const SIPS = 3;

/** 404 con un café de Java en lugar del cero: se puede beber a sorbos y volver a servir. */
@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <section class="pf-container pf-page nf" aria-labelledby="nf-t">
      <div class="code" aria-hidden="true">
        <span class="digit">4</span>
        <button type="button" class="cup" [class.sip]="sipping()" [attr.data-sips]="sips()" (click)="sip()" (animationend)="sipping.set(false)" [attr.aria-label]="empty() ? 'Servir otro café' : 'Tomar un sorbo de café'" tabindex="-1">
          <svg viewBox="0 0 140 150" width="140" height="150" focusable="false">
            <defs>
              <clipPath id="nf-inside"><path d="M24 42 H104 L96 112 Q94 122 84 122 H44 Q34 122 32 112 Z" /></clipPath>
            </defs>
            <g class="steam" [class.off]="empty()">
              <path d="M48 30 q-8 -9 0 -18 q8 -9 0 -18" />
              <path d="M64 28 q-8 -9 0 -18 q8 -9 0 -18" />
              <path d="M80 30 q-8 -9 0 -18 q8 -9 0 -18" />
            </g>
            <ellipse class="saucer" cx="64" cy="128" rx="56" ry="9" />
            <path class="handle" d="M102 56 Q128 56 124 80 Q120 100 96 98" />
            <path class="body" d="M24 42 H104 L96 112 Q94 122 84 122 H44 Q34 122 32 112 Z" />
            <g clip-path="url(#nf-inside)">
              <rect class="coffee" x="0" y="50" width="140" height="80" [style.transform]="'translateY(' + level() + 'px)'" />
            </g>
            <ellipse class="rim" cx="64" cy="42" rx="40" ry="7" />
          </svg>
        </button>
        <span class="digit">4</span>
      </div>

      <h1 id="nf-t" class="pf-display">Esta página no existe</h1>
      <p class="pf-lead">El enlace puede estar roto o la página se movió. Mientras tanto, el café sigue caliente: haz clic en la taza.</p>

      <pre class="trace" aria-label="Error simulado"><code><span class="l" style="--i: 0"><span class="k">GET</span> {{ path }}</span><span class="l" style="--i: 1"><span class="n">PageNotFoundException</span>: la ruta no existe</span><span class="l" style="--i: 2">    at <span class="f">Router.navigate</span>(Router.java:<span class="t">404</span>)</span><span class="l" style="--i: 3">    at <span class="f">Teclado.escribir</span>(Dedos.java:<span class="t">1</span>)</span><span class="l" style="--i: 4"><span class="cm">// Sugerencia: vuelve al inicio</span><span class="cursor"></span></span></code></pre>

      <div class="actions">
        <a class="pf-btn pf-btn--solid" routerLink="/">Ir al inicio</a>
        <a class="pf-btn pf-btn--quiet" routerLink="/java-backend">Ver los cursos</a>
        <a class="pf-btn pf-btn--quiet" routerLink="/notas">Leer las notas</a>
      </div>
      <p class="pf-sr" role="status" aria-live="polite">{{ status() }}</p>
    </section>
  `,
  styles: `
    .nf { min-height: 70vh; min-width: 0; }
    .nf > * { min-width: 0; max-width: 100%; }
    h1 { font-size: clamp(2.2rem, 6vw, 4.2rem); max-width: 16ch; margin: 8px 0 20px; }
    .actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 32px; }

    .code { display: flex; align-items: flex-end; gap: clamp(4px, 1.5vw, 16px); line-height: 1; }
    .digit {
      font: 700 clamp(7rem, 22vw, 13rem)/0.8 var(--font-display); letter-spacing: -0.04em; color: var(--ink);
      animation: drop 0.7s var(--ease-out) both;
    }
    .digit:last-child { animation-delay: 0.12s; }
    @keyframes drop { from { opacity: 0; transform: translateY(-40px) rotate(-6deg); } }

    .cup {
      all: unset; cursor: pointer; display: block; width: clamp(96px, 18vw, 160px); margin-bottom: -6px;
      animation: bob 3.2s ease-in-out infinite; -webkit-tap-highlight-color: transparent;
    }
    .cup svg { display: block; width: 100%; height: auto; overflow: visible; }
    .cup:hover .body, .cup:hover .rim { fill: var(--signal); }
    .cup.sip { animation: tilt 0.6s var(--ease-in-out); }
    @keyframes bob { 50% { transform: translateY(-6px) rotate(-2deg); } }
    @keyframes tilt { 40% { transform: rotate(-18deg) translateY(-8px); } }

    .body, .rim { fill: var(--ink); transition: fill 0.25s var(--ease-out); }
    .rim { fill: color-mix(in srgb, var(--ink) 80%, var(--canvas)); }
    .handle { fill: none; stroke: var(--ink); stroke-width: 9; stroke-linecap: round; }
    .saucer { fill: var(--raised); stroke: color-mix(in srgb, var(--ink) 20%, transparent); }
    .coffee { fill: #8a5a3b; transition: transform 0.6s var(--ease-out); }
    .steam path {
      fill: none; stroke: var(--ink-dim); stroke-width: 4; stroke-linecap: round;
      animation: steam 2.4s ease-in-out infinite; opacity: 0;
    }
    .steam path:nth-child(2) { animation-delay: 0.6s; }
    .steam path:nth-child(3) { animation-delay: 1.2s; }
    .steam.off path { animation: none; opacity: 0; }
    @keyframes steam {
      0% { opacity: 0; transform: translateY(6px); }
      40% { opacity: 0.8; }
      100% { opacity: 0; transform: translateY(-14px); }
    }

    .trace {
      margin: 8px 0 0; padding: 20px 24px; width: min(560px, 100%); box-sizing: border-box; overflow-x: auto; border-radius: var(--r-small);
      background: var(--code-bg); color: var(--v); font: 14px/1.7 var(--font-mono);
    }
    .l { display: block; white-space: pre; clip-path: inset(0 100% 0 0); animation: type 0.7s steps(28, end) forwards; animation-delay: calc(0.5s + var(--i) * 0.55s); }
    @keyframes type { to { clip-path: inset(0 0 0 0); } }
    .k { color: var(--k); } .n { color: var(--n); } .f { color: var(--f); } .t { color: var(--t); } .cm { color: var(--cm); }
    .cursor { display: inline-block; width: 0.6em; height: 1.1em; margin-left: 4px; vertical-align: -0.2em; background: var(--v); animation: blink 1s steps(1) infinite; }
    @keyframes blink { 50% { opacity: 0; } }

    @media (prefers-reduced-motion: reduce) {
      .digit, .cup, .cup.sip, .steam path, .cursor { animation: none; }
      .steam path { opacity: 0.6; }
      .l { animation: none; clip-path: none; }
      .coffee { transition: none; }
    }
  `,
})
export class NotFound {
  protected readonly sips = signal(0);
  protected readonly sipping = signal(false);
  protected readonly empty = computed(() => this.sips() >= SIPS);
  protected readonly level = computed(() => this.sips() * 26);
  protected readonly status = signal('');
  protected readonly path = decodeURI(inject(DOCUMENT).location?.pathname ?? '/').replace(/^\/blog-personal/, '') || '/';

  constructor() {
    inject(Seo).set({ title: 'Página no encontrada', description: 'La página que buscas no existe.' });
    inject(Meta).updateTag({ name: 'robots', content: 'noindex' });
  }

  protected sip(): void {
    if (this.empty()) {
      this.sips.set(0);
      this.status.set('Café servido de nuevo.');
      return;
    }
    this.sips.update((n) => n + 1);
    this.sipping.set(true);
    this.status.set(this.empty() ? 'Te terminaste el café. Haz clic otra vez para servir otro.' : 'Un sorbo menos.');
  }
}
