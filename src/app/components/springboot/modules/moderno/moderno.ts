import { Component, Input, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  preserveWhitespaces: true,
  selector: 'app-sb-module-m9',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './moderno.html',
  encapsulation: ViewEncapsulation.None
})
export class SbModuleM9Component {
  @Input() globalLesson!: number;
  @Input() isEval: boolean = false;
  @Input() answer!: (el: EventTarget | null, qId: string, correct: boolean) => void;
}
