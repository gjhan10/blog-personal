import { inject, Injectable } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Meta, Title } from '@angular/platform-browser';
import { SITE } from './site.config';

export type JsonLd = Record<string, unknown>;

export interface PageMeta {
  title: string;
  /** Añade « · Nombre» al final del título. Por defecto, sí. */
  brand?: boolean;
  description: string;
  /** Ruta sin barra inicial, por ejemplo `notas/mi-nota`. Vacía para la portada. */
  path?: string;
  type?: 'website' | 'article';
  /** Imagen para redes, relativa a la raíz del sitio. Por defecto, `og/default.png`. */
  image?: string;
  /** Datos estructurados de Schema.org. Se añade `@context` automáticamente. */
  jsonLd?: JsonLd | JsonLd[];
}

const LD_ID = 'ld-json';

@Injectable({ providedIn: 'root' })
export class Seo {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly doc = inject(DOCUMENT);

  /** URL absoluta y canónica de una ruta. Termina en `/`, igual que la sirve GitHub Pages. */
  url(path = ''): string {
    const clean = path.replace(/^\/+|\/+$/g, '');
    return clean ? `${SITE.url}/${clean}/` : `${SITE.url}/`;
  }

  person(): JsonLd {
    return {
      '@type': 'Person',
      '@id': `${SITE.url}/#autor`,
      name: SITE.name,
      jobTitle: SITE.role,
      url: this.url(),
      image: `${SITE.url}/assets/avatar.jpg`,
      address: { '@type': 'PostalAddress', addressLocality: 'Trujillo', addressCountry: 'PE' },
      sameAs: [SITE.github, SITE.linkedin],
      knowsAbout: ['Java', 'Spring Boot', 'Spring WebFlux', 'APIs REST', 'Microservicios', 'Microsoft Azure', 'Azure Kubernetes Service', 'Angular'],
      alumniOf: { '@type': 'CollegeOrUniversity', name: 'Universidad Nacional de Trujillo' },
    };
  }

  breadcrumbs(items: { name: string; path: string }[]): JsonLd {
    return {
      '@type': 'BreadcrumbList',
      itemListElement: [{ name: 'Inicio', path: '' }, ...items].map((item, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: item.name,
        item: this.url(item.path),
      })),
    };
  }

  set({ title, description, path = '', type = 'website', image = 'og/default.png', jsonLd, brand = true }: PageMeta): void {
    // En las lecciones el nombre del autor alargaría el título más allá de lo que muestra Google (~60 caracteres).
    const full = title === SITE.name || !brand ? title : `${title} · ${SITE.name}`;
    const url = this.url(path);
    const imageUrl = `${SITE.url}/${image}`;
    this.meta.removeTag("name='robots'");
    this.title.setTitle(full);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ property: 'og:title', content: full });
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ property: 'og:type', content: type });
    this.meta.updateTag({ property: 'og:url', content: url });
    this.meta.updateTag({ property: 'og:image', content: imageUrl });
    this.meta.updateTag({ property: 'og:image:width', content: '1200' });
    this.meta.updateTag({ property: 'og:image:height', content: '630' });
    this.meta.updateTag({ property: 'og:image:alt', content: full });
    this.meta.updateTag({ name: 'twitter:title', content: full });
    this.meta.updateTag({ name: 'twitter:description', content: description });
    this.meta.updateTag({ name: 'twitter:image', content: imageUrl });

    let link = this.doc.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = this.doc.createElement('link');
      link.rel = 'canonical';
      this.doc.head.appendChild(link);
    }
    link.href = url;

    this.setJsonLd(jsonLd);
  }

  private setJsonLd(data: JsonLd | JsonLd[] | undefined): void {
    this.doc.getElementById(LD_ID)?.remove();
    if (!data) return;
    const items = Array.isArray(data) ? data : [data];
    const payload = items.length === 1 ? { '@context': 'https://schema.org', ...items[0] } : { '@context': 'https://schema.org', '@graph': items };
    const script = this.doc.createElement('script');
    script.id = LD_ID;
    script.type = 'application/ld+json';
    // `<` escapado: el contenido nunca puede cerrar la etiqueta <script>.
    script.textContent = JSON.stringify(payload).replace(/</g, '\\u003c');
    this.doc.head.appendChild(script);
  }
}
