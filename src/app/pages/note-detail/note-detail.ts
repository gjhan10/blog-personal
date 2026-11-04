import { Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { formatDate, slugify } from '../../core/format';
import { Seo } from '../../core/seo.service';
import { SITE } from '../../core/site.config';
import { findCourse, lessonPath } from '../../data/courses.data';
import { findNote, NOTES, readingMinutes } from '../../data/notes.data';
import { Follow } from '../../shared/follow/follow';
import { Icon } from '../../shared/icon/icon';
import { RichText } from '../../shared/rich-text/rich-text';
import { NotFound } from '../not-found/not-found';

@Component({
  selector: 'app-note-detail',
  imports: [RouterLink, NotFound, RichText, Icon, Follow],
  templateUrl: './note-detail.html',
  styleUrl: './note-detail.scss',
})
export class NoteDetail {
  private readonly seo = inject(Seo);
  private readonly slug = toSignal(inject(ActivatedRoute).paramMap.pipe(map((p) => p.get('slug') ?? '')), { initialValue: '' });

  protected readonly site = SITE;
  protected readonly anchor = slugify;
  protected readonly copied = signal(false);
  protected readonly note = computed(() => findNote(this.slug()));
  protected readonly minutes = computed(() => {
    const n = this.note();
    return n ? readingMinutes(n) : 0;
  });
  protected readonly date = computed(() => formatDate(this.note()?.date ?? '', 'long'));
  protected readonly toc = computed(() =>
    (this.note()?.body ?? []).flatMap((b) => (b.type === 'h2' ? [{ id: slugify(b.text), text: b.text }] : [])),
  );
  protected readonly neighbours = computed(() => {
    const i = NOTES.findIndex((n) => n.slug === this.slug());
    return { newer: NOTES[i - 1], older: NOTES[i + 1] };
  });

  /** Curso donde se profundiza en el tema de la nota. */
  protected readonly course = computed(() => {
    const ref = this.note()?.course;
    const c = ref && findCourse(ref.id);
    if (!c || !ref || !c.modules[ref.module]) return null;
    return { title: c.title, module: c.modules[ref.module].title, href: lessonPath(c, ref.module, 0), level: c.level };
  });

  protected readonly share = computed(() => {
    const n = this.note();
    if (!n) return null;
    const url = encodeURIComponent(this.seo.url(`notas/${n.slug}`));
    const text = encodeURIComponent(n.title);
    return {
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
      x: `https://x.com/intent/post?url=${url}&text=${text}`,
      whatsapp: `https://wa.me/?text=${text}%20${url}`,
    };
  });

  constructor() {
    effect(() => {
      const n = this.note();
      if (!n) return;
      const path = `notas/${n.slug}`;
      this.seo.set({
        title: n.title,
        description: n.summary,
        path,
        type: 'article',
        jsonLd: [
          {
            '@type': 'BlogPosting',
            headline: n.title,
            description: n.summary,
            url: this.seo.url(path),
            mainEntityOfPage: this.seo.url(path),
            datePublished: n.date,
            dateModified: n.date,
            inLanguage: 'es',
            keywords: n.tags.join(', '),
            articleSection: n.category,
            image: `${SITE.url}/og/default.png`,
            author: { '@type': 'Person', name: SITE.name, url: this.seo.url('sobre-mi') },
          },
          this.seo.breadcrumbs([
            { name: 'Notas', path: 'notas' },
            { name: n.title, path },
          ]),
        ],
      });
    });
  }

  protected async copyLink(): Promise<void> {
    const n = this.note();
    if (!n) return;
    try {
      await navigator.clipboard.writeText(this.seo.url(`notas/${n.slug}`));
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 2000);
    } catch {
      this.copied.set(false);
    }
  }
}
