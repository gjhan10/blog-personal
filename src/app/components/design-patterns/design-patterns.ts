import { Component, ViewEncapsulation } from '@angular/core';
import { DpModuleM1Component } from './modules/creational/creational';
import { DpModuleM2Component } from './modules/structural/structural';
import { DpModuleM3Component } from './modules/behavioral/behavioral';
import { CourseBase } from '../course-base';
import { course } from '../../data/courses.data';
import { CourseLayout } from '../course-layout/course-layout';

@Component({
  selector: 'app-design-patterns',
  imports: [CourseLayout, DpModuleM1Component, DpModuleM2Component, DpModuleM3Component],
  encapsulation: ViewEncapsulation.None,
  styleUrls: ['./design-patterns.scss'],
  templateUrl: './design-patterns.html',
})
export class DesignPatterns extends CourseBase {
  readonly data = course('design-patterns');
}
