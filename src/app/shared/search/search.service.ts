import { Injectable, signal } from '@angular/core';

/** Estado compartido de la paleta de búsqueda: el botón del header la abre, la paleta la muestra. */
@Injectable({ providedIn: 'root' })
export class SearchService {
  readonly isOpen = signal(false);

  open(): void {
    this.isOpen.set(true);
  }

  close(): void {
    this.isOpen.set(false);
  }
}
