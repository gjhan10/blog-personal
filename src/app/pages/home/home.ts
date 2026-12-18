import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Seo } from '../../core/seo.service';
import { SITE } from '../../core/site.config';
import { COURSE_TOTALS } from '../../data/courses.data';
import { yearsOfExperience } from '../../data/skills.data';
import { SoftsparkBand } from '../../shared/softspark-band/softspark-band';

@Component({
  selector: 'app-home',
  imports: [RouterLink, SoftsparkBand],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  protected readonly site = SITE;
  protected readonly totals = COURSE_TOTALS;
  protected readonly years = yearsOfExperience();

  constructor() {
    const seo = inject(Seo);
    seo.set({
      title: SITE.name,
      description:
        'Jhan Gutierrez, desarrollador Java backend en Trujillo, Perú: APIs y microservicios con Spring Boot en Azure. Cursos gratuitos de Java backend, proyectos y notas técnicas.',
      jsonLd: [
        seo.person(),
        { '@type': 'WebSite', name: SITE.name, url: seo.url(), inLanguage: 'es', author: { '@id': `${SITE.url}/#autor` } },
      ],
    });
  }
}
