import { Component, computed, effect, ElementRef, inject, PLATFORM_ID, signal, viewChild } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { buildIndex, GROUP_ORDER, search, SearchGroup, SearchResult, suggestions } from './search-index';
import { SearchService } from './search.service';

interface Row {
  result: SearchResult;
  index: number;
}

interface GroupView {
  name: SearchGroup | 'Sugerencias';
  rows: Row[];
}

@Component({
  selector: 'app-search-palette',
  templateUrl: './search-palette.html',
  styleUrl: './search-palette.scss',
  host: { '(document:keydown)': 'onDocumentKey($event)' },
})
export class SearchPalette {
  private readonly service = inject(SearchService);
  private readonly router = inject(Router);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly input = viewChild.required<ElementRef<HTMLInputElement>>('input');
  private readonly list = viewChild<ElementRef<HTMLElement>>('list');

  private readonly index = buildIndex();
  protected readonly query = signal('');
  protected readonly active = signal(0);

  protected readonly results = computed<SearchResult[]>(() =>
    this.query().trim() ? search(this.index, this.query()) : suggestions(this.index),
  );

  protected readonly groups = computed<GroupView[]>(() => {
    const results = this.results();
    if (!this.query().trim()) return [{ name: 'Sugerencias', rows: results.map((result, index) => ({ result, index })) }];
    // Agrupa manteniendo el índice plano (el orden visual) para el teclado.
    const groups: GroupView[] = [];
    for (const name of GROUP_ORDER) {
      const rows = results.filter((r) => r.entry.group === name).map((result) => ({ result, index: 0 }));
      if (rows.length) groups.push({ name, rows });
    }
    let i = 0;
    for (const g of groups) for (const r of g.rows) r.index = i++;
    return groups;
  });

  /** Resultados en el orden en que se ven (agrupados). */
  private readonly flat = computed(() => this.groups().flatMap((g) => g.rows.map((r) => r.result)));

  protected readonly activeId = computed(() => (this.flat().length ? `search-opt-${this.active()}` : null));

  constructor() {
    effect(() => {
      if (!this.browser) return;
      const dlg = this.dialog().nativeElement;
      if (this.service.isOpen()) {
        if (!dlg.open) {
          this.query.set('');
          this.active.set(0);
          dlg.showModal();
          this.input().nativeElement.focus();
        }
      } else if (dlg.open) {
        dlg.close();
      }
    });
  }

  protected onInput(value: string): void {
    this.query.set(value);
    this.active.set(0);
    this.list()?.nativeElement.scrollTo({ top: 0 });
  }

  protected onKey(e: KeyboardEvent): void {
    const n = this.flat().length;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!n) return;
      const step = e.key === 'ArrowDown' ? 1 : -1;
      this.active.set((this.active() + step + n) % n);
      this.scrollActive();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const r = this.flat()[this.active()];
      if (r) this.go(r.entry.url);
    }
  }

  protected go(url: string): void {
    this.service.close();
    void this.router.navigateByUrl(url);
  }

  /** Clic fuera de la caja: el objetivo es el propio <dialog> (el fondo). */
  protected onDialogClick(e: MouseEvent): void {
    if (e.target === this.dialog().nativeElement) this.service.close();
  }

  /** Esc o cierre nativo del diálogo. */
  protected onDialogClose(): void {
    this.service.close();
  }

  protected onDocumentKey(e: KeyboardEvent): void {
    if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (this.service.isOpen()) this.service.close();
      else this.service.open();
      return;
    }
    if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !this.service.isOpen() && !isTyping(e.target)) {
      e.preventDefault();
      this.service.open();
    }
  }

  private scrollActive(): void {
    if (!this.browser) return;
    queueMicrotask(() => document.getElementById(`search-opt-${this.active()}`)?.scrollIntoView({ block: 'nearest' }));
  }
}

function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName);
}
