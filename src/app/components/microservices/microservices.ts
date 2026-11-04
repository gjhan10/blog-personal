import { Component, ViewEncapsulation } from '@angular/core';
import { MsModuleM1Component } from './modules/fundamentos/fundamentos';
import { MsModuleM2Component } from './modules/comunicacion/comunicacion';
import { MsModuleM3Component } from './modules/resiliencia/resiliencia';
import { MsModuleM4Component } from './modules/cqrs/cqrs';
import { MsModuleM5Component } from './modules/gateway/gateway';
import { MsModuleM6Component } from './modules/observabilidad/observabilidad';
import { CourseBase } from '../course-base';
import { course } from '../../data/courses.data';
import { CourseLayout } from '../course-layout/course-layout';

@Component({
  selector: 'app-microservices',
  imports: [CourseLayout, MsModuleM1Component, MsModuleM2Component, MsModuleM3Component, MsModuleM4Component, MsModuleM5Component, MsModuleM6Component],
  encapsulation: ViewEncapsulation.None,
  styleUrls: ['./microservices.scss'],
  templateUrl: './microservices.html',
})
export class Microservices extends CourseBase {
  readonly data = course('microservices');
}
