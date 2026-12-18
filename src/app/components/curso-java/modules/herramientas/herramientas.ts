import { Component, Input, TemplateRef, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  preserveWhitespaces: true,
  selector: 'app-module-m10',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './herramientas.html',
  encapsulation: ViewEncapsulation.None
})
export class ModuleM10Component {
  @Input() globalLesson!: number;
  @Input() playground!: TemplateRef<any>;
  /** Plantilla de un ejercicio evaluado; contexto: { id, n }. */
  @Input() exercise!: TemplateRef<any>;
  @Input() isEval: boolean = false;
  @Input() answer!: (el: EventTarget | null, qId: string, correct: boolean) => void;
}
