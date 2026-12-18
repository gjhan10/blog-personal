import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE } from '../../core/site.config';
import { COURSE_TOTALS } from '../../data/courses.data';
import { JOBS, MAIN_STACK, yearsOfExperience } from '../../data/skills.data';

@Component({
  selector: 'app-about-profile',
  imports: [RouterLink],
  templateUrl: './about-profile.html',
  styleUrl: './about-profile.scss',
})
export class AboutProfile {
  protected readonly site = SITE;
  protected readonly years = yearsOfExperience();
  protected readonly lessons = COURSE_TOTALS.lessons;
  protected readonly jobs = JOBS;
  protected readonly stack = MAIN_STACK;
}
