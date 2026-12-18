import { Routes } from '@angular/router';

const cursoJava = () => import('./components/curso-java/curso-java').then((m) => m.CursoJava);
const springboot = () => import('./components/springboot/springboot').then((m) => m.SpringBoot);
const webflux = () => import('./components/webflux/webflux').then((m) => m.WebFlux);
const designPatterns = () => import('./components/design-patterns/design-patterns').then((m) => m.DesignPatterns);
const microservices = () => import('./components/microservices/microservices').then((m) => m.Microservices);

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/home/home').then((m) => m.Home), title: 'Jhan Gutierrez' },
  { path: 'proyectos', loadComponent: () => import('./pages/projects/projects').then((m) => m.Projects) },
  { path: 'proyectos/:slug', loadComponent: () => import('./pages/project-detail/project-detail').then((m) => m.ProjectDetail) },
  // Aprendizaje repetía Cursos y Proyectos: la URL antigua lleva a los cursos.
  { path: 'aprendizaje', redirectTo: 'java-backend' },
  { path: 'notas', loadComponent: () => import('./pages/notes/notes').then((m) => m.Notes) },
  { path: 'notas/:slug', loadComponent: () => import('./pages/note-detail/note-detail').then((m) => m.NoteDetail) },
  { path: 'sobre-mi', loadComponent: () => import('./pages/about/about').then((m) => m.About) },
  { path: 'contacto', data: { compactFooter: true }, loadComponent: () => import('./pages/contact/contact').then((m) => m.Contact) },

  { path: 'java-backend', loadComponent: () => import('./pages/courses/courses').then((m) => m.Courses) },
  // Cada curso tiene su portada y una URL por lección: /curso/modulo/leccion.
  { path: 'curso-java', loadComponent: cursoJava },
  { path: 'curso-java/:modulo/:leccion', loadComponent: cursoJava },
  { path: 'springboot', loadComponent: springboot },
  { path: 'springboot/:modulo/:leccion', loadComponent: springboot },
  { path: 'webflux', loadComponent: webflux },
  { path: 'webflux/:modulo/:leccion', loadComponent: webflux },
  { path: 'design-patterns', loadComponent: designPatterns },
  { path: 'design-patterns/:modulo/:leccion', loadComponent: designPatterns },
  { path: 'microservices', loadComponent: microservices },
  { path: 'microservices/:modulo/:leccion', loadComponent: microservices },

  { path: '**', data: { compactFooter: true }, loadComponent: () => import('./pages/not-found/not-found').then((m) => m.NotFound) },
];
