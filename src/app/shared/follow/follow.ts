import { Component } from '@angular/core';
import { SITE } from '../../core/site.config';
import { Icon } from '../icon/icon';

/** Invitación a seguir las novedades: RSS siempre; newsletter solo si hay un servicio configurado en `SITE`. */
@Component({
  selector: 'app-follow',
  imports: [Icon],
  template: `
    <p class="lead">{{ site.newsletterUrl ? 'Recibe las notas y cursos nuevos.' : 'Sigue las notas nuevas con tu lector de RSS.' }}</p>
    <div class="links">
      @if (site.newsletterUrl) {
        <a class="pf-btn pf-btn--solid" [href]="site.newsletterUrl" target="_blank" rel="noopener">
          Suscribirme al boletín <app-icon name="arrow-up-right" /><span class="pf-sr">(se abre en una pestaña nueva)</span>
        </a>
      }
      <a class="pf-btn pf-btn--quiet" href="feed.xml" type="application/rss+xml">Feed RSS</a>
    </div>
  `,
  styles: `
    :host { display: block; }
    .lead { margin: 0 0 12px; color: inherit; opacity: 0.85; }
    .links { display: flex; flex-wrap: wrap; gap: 12px; }
  `,
})
export class Follow {
  protected readonly site = SITE;
}
