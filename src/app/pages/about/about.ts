import { Component, inject } from '@angular/core';
import { Seo } from '../../core/seo.service';
import { AboutProfile } from '../../shared/about-profile/about-profile';

@Component({
  selector: 'app-about',
  imports: [AboutProfile],
  template: `
    <div class="pf-container pf-page">
      <app-about-profile />
    </div>
  `,
})
export class About {
  constructor() {
    const seo = inject(Seo);
    seo.set({
      title: 'Sobre mí',
      description:
        'Jhan Gutierrez, desarrollador Java backend en Trujillo, Perú: APIs y microservicios con Spring Boot y WebFlux para banca, desplegados en Azure. Experiencia en Encora y NTT DATA.',
      path: 'sobre-mi',
      jsonLd: [{ '@type': 'ProfilePage', url: seo.url('sobre-mi'), mainEntity: seo.person() }, seo.breadcrumbs([{ name: 'Sobre mí', path: 'sobre-mi' }])],
    });
  }
}
