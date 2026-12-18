import { afterNextRender, Component, effect, HostListener, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs';
import { SITE } from '../../core/site.config';
import { Icon } from '../../shared/icon/icon';
import { ThemeToggle } from '../../shared/theme-toggle/theme-toggle';
import { SearchPalette } from '../../shared/search/search-palette';
import { SearchService } from '../../shared/search/search.service';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive, Icon, ThemeToggle, SearchPalette],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {
  protected readonly site = SITE;
  protected readonly menuOpen = signal(false);
  private readonly search = inject(SearchService);
  /** Atajo mostrado en el botón; en el servidor (prerender) se asume Ctrl. */
  protected readonly shortcut = signal('Ctrl K');

  protected readonly links = [
    { path: '/java-backend', label: 'Cursos' },
    { path: '/proyectos', label: 'Proyectos' },
    { path: '/notas', label: 'Notas' },
    { path: '/sobre-mi', label: 'Sobre mí' },
    { path: '/contacto', label: 'Contacto' },
  ];

  constructor() {
    inject(Router).events
      .pipe(filter((e) => e instanceof NavigationEnd))
      .subscribe(() => this.menuOpen.set(false));

    effect(() => {
      if (typeof document !== 'undefined') document.body.style.overflow = this.menuOpen() ? 'hidden' : '';
    });

    afterNextRender(() => {
      if (/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)) this.shortcut.set('⌘K');
    });
  }

  protected openSearch(): void {
    this.menuOpen.set(false);
    this.search.open();
  }

  protected toggle(): void {
    this.menuOpen.update((v) => !v);
  }

  @HostListener('document:keydown.escape')
  protected close(): void {
    this.menuOpen.set(false);
  }
}
