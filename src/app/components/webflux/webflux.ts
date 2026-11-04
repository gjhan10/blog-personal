import { Component, ViewEncapsulation } from '@angular/core';
import { WfModuleM1Component } from './modules/intro/intro';
import { WfModuleM2Component } from './modules/flux-mono/flux-mono';
import { WfModuleM3Component } from './modules/router-fn/router-fn';
import { WfModuleM4Component } from './modules/r2dbc/r2dbc';
import { WfModuleM5Component } from './modules/security/security';
import { WfModuleM6Component } from './modules/webclient/webclient';
import { WfModuleM7Component } from './modules/testing/testing';
import { WfModuleM8Component } from './modules/deploy/deploy';
import { CourseBase } from '../course-base';
import { course } from '../../data/courses.data';
import { CourseLayout } from '../course-layout/course-layout';

@Component({
  selector: 'app-webflux',
  imports: [CourseLayout, WfModuleM1Component, WfModuleM2Component, WfModuleM3Component, WfModuleM4Component, WfModuleM5Component, WfModuleM6Component, WfModuleM7Component, WfModuleM8Component],
  encapsulation: ViewEncapsulation.None,
  styleUrls: ['./webflux.scss'],
  templateUrl: './webflux.html',
})
export class WebFlux extends CourseBase {
  readonly data = course('webflux');
}
