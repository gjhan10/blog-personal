import { Component, ViewEncapsulation } from '@angular/core';
import { SbModuleM1Component } from './modules/intro/intro';
import { SbModuleM2Component } from './modules/ioc/ioc';
import { SbModuleM3Component } from './modules/rest/rest';
import { SbModuleM4Component } from './modules/jpa/jpa';
import { SbModuleM5Component } from './modules/security/security';
import { SbModuleM6Component } from './modules/testing/testing';
import { SbModuleM7Component } from './modules/actuator/actuator';
import { SbModuleM8Component } from './modules/deploy/deploy';
import { SbModuleM9Component } from './modules/moderno/moderno';
import { CourseBase } from '../course-base';
import { course } from '../../data/courses.data';
import { CourseLayout } from '../course-layout/course-layout';

@Component({
  selector: 'app-springboot',
  imports: [CourseLayout, SbModuleM1Component, SbModuleM2Component, SbModuleM3Component, SbModuleM4Component, SbModuleM5Component, SbModuleM6Component, SbModuleM7Component, SbModuleM8Component, SbModuleM9Component],
  encapsulation: ViewEncapsulation.None,
  styleUrls: ['./springboot.scss'],
  templateUrl: './springboot.html',
})
export class SpringBoot extends CourseBase {
  readonly data = course('springboot');
}
