import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationCancel, NavigationEnd, NavigationError, NavigationStart, Router, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { Footer } from './components/footer/footer';
import { Header } from './components/header/header';
import { SocialSidebar } from './components/social-sidebar/social-sidebar';

const COURSE_ROUTES = ['/curso-java', '/springboot', '/webflux', '/design-patterns', '/microservices'];

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, Footer, SocialSidebar],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  private readonly router = inject(Router);

  protected readonly loading = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationStart || e instanceof NavigationEnd || e instanceof NavigationCancel || e instanceof NavigationError),
      map((e) => e instanceof NavigationStart),
    ),
    { initialValue: false },
  );

  /** En Contacto y en la 404 el gran bloque de contacto del pie sobra: se muestra la versión compacta. */
  protected readonly compactFooter = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map(() => {
        let r = this.router.routerState.snapshot.root;
        while (r.firstChild) r = r.firstChild;
        return r.data['compactFooter'] === true;
      }),
    ),
    { initialValue: false },
  );

  protected readonly isCourse = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map((e) => COURSE_ROUTES.some((r) => (e as NavigationEnd).urlAfterRedirects.startsWith(r))),
    ),
    { initialValue: false },
  );
}
