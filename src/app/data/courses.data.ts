import { slugify } from '../core/format';

export interface CourseModule {
  badge: string;
  title: string;
  desc: string;
  /** Índice de la primera lección del módulo en las plantillas (`globalLesson`). Las evaluaciones no cuentan. */
  offset: number;
  lessons: string[];
  /** Slugs anteriores del módulo, para que los enlaces viejos sigan llevando a la lección. */
  formerSlugs?: string[];
  /** Slugs anteriores de lecciones renombradas → título actual. */
  formerLessonSlugs?: Record<string, string>;
}

export interface Course {
  id: string;
  badge: string;
  title: string;
  desc: string;
  intro: string;
  completeText: string;
  level: string;
  requires: string;
  tags: string[];
  modules: CourseModule[];
}

export interface LessonRef {
  m: number;
  l: number;
}

export const COURSES: Course[] = [
  {
    id: 'curso-java',
    badge: 'JAVA',
    title: 'Java: de cero a experto',
    desc: 'Fundamentos, OOP, colecciones, lambdas, concurrencia, novedades hasta Java 27, pruebas y herramientas de build.',
    intro: 'Java desde los fundamentos hasta las novedades de Java 27: OOP, colecciones, lambdas, concurrencia, Java moderno, Maven, Gradle y pruebas con JUnit, con un editor para ejecutar los ejemplos y ejercicios que se corrigen solos.',
    completeText: 'Recorriste Java desde «Hola, mundo» hasta las novedades de Java 27: fundamentos, OOP, colecciones, lambdas, concurrencia, Java moderno, herramientas de build y pruebas.',
    level: 'Fundamentos → Avanzado',
    requires: 'Ninguno: empieza desde cero.',
    tags: ['JDK', 'OOP', 'Stream API', 'Concurrencia', 'JUnit 5', 'Java 25 LTS'],
    modules: [
      {
        badge: 'M1', title: 'Fundamentos', offset: 0,
        desc: 'Variables, tipos primitivos, operadores y control de flujo básico.',
        lessons: ['Introducción a Java', 'Instalación & Setup', 'Variables y Tipos', 'Operadores', 'if / else', 'switch', 'Bucles for', 'while / do-while', 'break / continue', 'Evaluación'],
      },
      {
        badge: 'M2', title: 'OOP', offset: 9,
        desc: 'Clases, objetos, herencia, polimorfismo e interfaces.',
        lessons: ['Introducción a POO', 'Clases & Objetos', 'Métodos', 'Constructores', 'Miembros estáticos', 'Abstracción', 'Encapsulamiento', 'Herencia', 'Clases Abstractas', 'Polimorfismo', 'Interfaces', 'Enumeraciones', 'Evaluación'],
      },
      {
        badge: 'M3', title: 'Arrays & Colecciones', offset: 21,
        desc: 'Arrays 1D/2D, ArrayList, HashMap, HashSet e iteración.',
        lessons: ['Arrays 1D', 'Arrays 2D', 'Iteración colecciones', 'ArrayList & LinkedList', 'HashMap & HashSet', 'Evaluación'],
      },
      {
        badge: 'M4', title: 'Recursividad', offset: 26,
        desc: 'Caso base, caso recursivo, recursión directa/indirecta, memoización y trampolín.',
        lessons: ['Recursividad', 'Evaluación'],
      },
      {
        badge: 'M5', title: 'Excepciones', offset: 28,
        desc: 'try/catch/finally, jerarquía, excepciones custom y try-with-resources.',
        lessons: ['try / catch / finally', 'Jerarquía excepciones', 'Excepciones custom', 'try-with-resources', 'Evaluación'],
      },
      {
        badge: 'M6', title: 'Genéricos & Lambdas', offset: 32,
        desc: 'Generics, lambdas, interfaces funcionales, Stream API y Optional.',
        lessons: ['Generics', 'Expresiones Lambda', 'Interfaces funcionales', 'Stream API', 'Optional', 'Evaluación'],
      },
      {
        badge: 'M7', title: 'E/S & Archivos', offset: 37,
        desc: 'Lectura/escritura, NIO.2 y serialización de objetos.',
        lessons: ['Lectura / Escritura', 'NIO.2 & Paths', 'Serialización', 'Evaluación'],
      },
      {
        badge: 'M8', title: 'Concurrencia', offset: 40,
        desc: 'Threads, sincronización, ExecutorService y CompletableFuture.',
        lessons: ['Threads & Runnable', 'Sincronización', 'ExecutorService', 'CompletableFuture', 'Evaluación'],
      },
      {
        badge: 'M9', title: 'Java moderno', offset: 44, formerSlugs: ['java-9-24'],
        desc: 'De Java 8 a 17, Records, Sealed Classes, Pattern Matching, Virtual Threads y las novedades de Java 22 a 27.',
        lessons: ['De Java 8 a 17', 'Records (Java 16)', 'Sealed Classes (Java 17)', 'Pattern Matching (Java 21)', 'Virtual Threads (Java 21)', 'Text Blocks y formatted()', 'Novedades Java 22–24', 'Java 25 (LTS)', 'Java 26 y 27', 'Evaluación'],
        formerLessonSlugs: { 'text-blocks-templates': 'Text Blocks y formatted()' },
      },
      {
        badge: 'M10', title: 'Herramientas y buenas prácticas', offset: 53,
        desc: 'Strings, equals y hashCode, ordenación, fechas con java.time, Maven y Gradle, pruebas con JUnit 5 y Mockito, y ejercicios corregidos automáticamente.',
        lessons: ['Strings y StringBuilder', 'equals, hashCode y Comparable', 'Fechas con java.time', 'Maven y Gradle', 'Pruebas con JUnit 5 y Mockito', 'Práctica: ejercicios', 'Evaluación'],
      },
    ],
  },
  {
    id: 'springboot',
    badge: 'SB',
    title: 'Spring Boot: principiante a avanzado',
    desc: 'IoC, Spring MVC REST, Spring Data JPA, Spring Security, testing, despliegue con Docker y lo nuevo de Spring Boot 4.',
    intro: 'Spring Boot desde el primer proyecto hasta el despliegue con Docker: IoC, APIs REST, JPA, seguridad, testing, observabilidad y las novedades de Spring Boot 4.',
    completeText: 'Recorriste Spring Boot desde el primer proyecto hasta el despliegue con Docker y CI/CD.',
    level: 'Principiante → Avanzado',
    requires: 'Java con OOP, colecciones y lambdas (la ruta de Java).',
    tags: ['Spring Boot 4', 'IoC/DI', 'REST', 'JPA', 'JWT', 'Docker'],
    modules: [
      {
        badge: 'M1', title: 'Introducción & Setup', offset: 0,
        desc: 'Spring Initializr, starters, autoconfiguración y tu primera API REST.',
        lessons: ['¿Qué es Spring Boot?', 'Spring Initializr', 'Starters y autoconfiguración', 'application.properties', '@SpringBootApplication', 'Primera API REST', 'Evaluación'],
        formerLessonSlugs: { 'starters-autoconfiguration': 'Starters y autoconfiguración' },
      },
      {
        badge: 'M2', title: 'IoC & Dependency Injection', offset: 6,
        desc: 'Contenedor IoC, beans, estereotipos, @Autowired y scopes.',
        lessons: ['Contenedor IoC', 'Beans & Estereotipos', '@Autowired & DI', 'Constructor Injection', 'Bean Scopes', '@Profile & @Configuration', 'Evaluación'],
      },
      {
        badge: 'M3', title: 'Spring MVC REST', offset: 12,
        desc: '@RestController, endpoints, DTOs, validación y manejo de errores.',
        lessons: ['REST & HTTP', '@RestController', '@PathVariable & @RequestParam', '@RequestBody & DTOs', 'Validación con @Valid', '@ExceptionHandler & @ControllerAdvice', 'ResponseEntity', 'Evaluación'],
      },
      {
        badge: 'M4', title: 'Spring Data JPA', offset: 19,
        desc: 'Entities, repositorios, JPQL, relaciones, paginación y transacciones.',
        lessons: ['JPA & Hibernate', '@Entity & @Table', 'CrudRepository & JpaRepository', 'JPQL & @Query', 'Relaciones @OneToMany & @ManyToMany', 'Paginación y ordenación', '@Transactional', 'Evaluación'],
        formerLessonSlugs: { 'pagination-sorting': 'Paginación y ordenación' },
      },
      {
        badge: 'M5', title: 'Spring Security', offset: 26,
        desc: 'Autenticación, JWT, SecurityFilterChain y seguridad a nivel de método.',
        lessons: ['Spring Security Intro', 'Configuración básica', 'JWT Authentication', 'SecurityFilterChain', 'Method Security (@PreAuthorize)', 'OAuth2 Basics', 'Evaluación'],
      },
      {
        badge: 'M6', title: 'Testing', offset: 32,
        desc: 'JUnit 5, Mockito, MockMvc, @SpringBootTest y @DataJpaTest.',
        lessons: ['JUnit 5 con Spring', 'Mockito', 'MockMvc', '@SpringBootTest', '@DataJpaTest', 'Evaluación'],
      },
      {
        badge: 'M7', title: 'Actuator & Métricas', offset: 37,
        desc: 'Spring Actuator, health checks, métricas con Micrometer y Prometheus.',
        lessons: ['Spring Boot Actuator', 'Micrometer', 'Prometheus & Grafana', 'Distributed Tracing', 'Evaluación'],
      },
      {
        badge: 'M8', title: 'Despliegue', offset: 41,
        desc: 'Profiles, logging, Dockerfile, docker-compose y CI/CD básico.',
        lessons: ['Profiles', 'Docker', 'docker-compose', 'Kubernetes Basics', 'CI/CD con GitHub Actions', 'Evaluación'],
      },
      {
        badge: 'M9', title: 'Spring Boot moderno', offset: 46,
        desc: 'Spring Boot 4, clientes HTTP declarativos, hilos virtuales, ProblemDetail y Testcontainers.',
        lessons: ['Novedades de Spring Boot 4', 'Clientes HTTP: RestClient y @HttpExchange', 'Hilos virtuales en Spring Boot', 'Errores con ProblemDetail', 'Pruebas con Testcontainers', 'Evaluación'],
      },
    ],
  },
  {
    id: 'webflux',
    badge: 'WF',
    title: 'Spring WebFlux: programación reactiva',
    desc: 'Reactive Streams, Project Reactor, WebFlux, R2DBC, WebClient y seguridad reactiva.',
    intro: 'Programación reactiva con Project Reactor y Spring WebFlux: Mono y Flux, controladores, R2DBC, seguridad, WebClient y testing.',
    completeText: 'Recorriste la programación reactiva con Project Reactor y Spring WebFlux, de los fundamentos al despliegue.',
    level: 'Principiante → Avanzado',
    requires: 'Spring Boot y la Stream API de Java.',
    tags: ['Mono/Flux', 'R2DBC', 'WebClient', 'Reactor', 'SSE'],
    modules: [
      {
        badge: 'M1', title: 'Programación Reactiva', offset: 0,
        desc: 'Paradigma reactivo, Reactive Streams, backpressure y el patrón Observer.',
        lessons: ['¿Qué es reactivo?', 'Reactive Streams spec', 'Project Reactor', 'Backpressure', 'Cold vs Hot Publishers', 'Schedulers', 'Operadores de composición', 'Evaluación'],
      },
      {
        badge: 'M2', title: 'Flux & Mono', offset: 7,
        desc: 'Operadores esenciales de Project Reactor para transformar y combinar flujos.',
        lessons: ['Mono: creación y suscripción', 'Flux: creación y suscripción', 'map, flatMap y switchMap', 'filter, take & skip', 'zip, merge & concat', 'onError & retry', 'Testing con StepVerifier', 'Evaluación'],
        formerLessonSlugs: { 'map-flatmap': 'map, flatMap y switchMap' },
      },
      {
        badge: 'M3', title: 'WebFlux Controllers', offset: 15,
        desc: '@RestController reactivo, Router Functions y manejo de errores no bloqueante.',
        lessons: ['Spring WebFlux setup', '@RestController reactivo', 'Router Functions', 'Manejo de errores global', 'SSE (Server-Sent Events)', 'Evaluación'],
      },
      {
        badge: 'M4', title: 'R2DBC & Reactive Data', offset: 21,
        desc: 'Acceso reactivo a bases de datos con R2DBC y Spring Data R2DBC.',
        lessons: ['R2DBC vs JDBC', 'ReactiveCrudRepository', 'Queries y @Query reactivas', 'Transacciones reactivas', 'Redis reactivo con Lettuce', 'Evaluación'],
      },
      {
        badge: 'M5', title: 'Security Reactivo', offset: 27,
        desc: 'Spring Security WebFlux, JWT reactivo y SecurityWebFilterChain.',
        lessons: ['SecurityWebFilterChain', 'ReactiveAuthenticationManager', 'JWT con WebFlux', '@PreAuthorize reactivo y CORS', 'Evaluación'],
      },
      {
        badge: 'M6', title: 'WebClient', offset: 32,
        desc: 'Cliente HTTP reactivo no bloqueante para consumir APIs externas.',
        lessons: ['WebClient setup', 'GET & POST reactivos', 'Manejo de errores HTTP', 'Timeouts, retry y ExchangeFilterFunction', 'Evaluación'],
      },
      {
        badge: 'M7', title: 'Testing Reactivo', offset: 37,
        desc: 'StepVerifier, WebTestClient y testing de flujos asíncronos.',
        lessons: ['StepVerifier avanzado', 'WebTestClient', '@WebFluxTest y mocking', 'Evaluación'],
      },
      {
        badge: 'M8', title: 'Deploy & Performance', offset: 41,
        desc: 'Netty vs Tomcat, threading model, profiling y deploy en contenedores.',
        lessons: ['Modelo de hilos de Netty', 'BlockHound', 'Docker y Kubernetes para WebFlux', 'Evaluación'],
      },
    ],
  },
  {
    id: 'design-patterns',
    badge: 'DP',
    title: 'Patrones de diseño: los 23 de GoF',
    desc: 'Los 23 patrones GoF: creacionales, estructurales y de comportamiento con ejemplos en Java.',
    intro: 'Los 23 patrones del libro Gang of Four, agrupados en creacionales, estructurales y de comportamiento, con implementación en Java.',
    completeText: 'Recorriste los 23 patrones de diseño GoF: creacionales, estructurales y de comportamiento.',
    level: 'Intermedio → Avanzado',
    requires: 'Java orientado a objetos: clases, interfaces y herencia.',
    tags: ['GoF', 'Creacionales', 'Estructurales', 'Comportamiento', 'UML'],
    modules: [
      {
        badge: 'M1', title: 'Creacionales', offset: 0,
        desc: 'Patrones que abstraen el proceso de creación de objetos, desacoplando al cliente de la clase concreta.',
        lessons: ['Singleton', 'Factory Method', 'Abstract Factory', 'Builder', 'Prototype', 'Evaluación'],
      },
      {
        badge: 'M2', title: 'Estructurales', offset: 5,
        desc: 'Patrones que componen clases u objetos para formar estructuras más grandes manteniendo flexibilidad.',
        lessons: ['Adapter', 'Bridge', 'Composite', 'Decorator', 'Facade', 'Flyweight', 'Proxy', 'Evaluación'],
      },
      {
        badge: 'M3', title: 'Comportamiento', offset: 12,
        desc: 'Patrones que definen algoritmos, responsabilidades y la comunicación entre objetos.',
        lessons: ['Chain of Responsibility', 'Command', 'Iterator', 'Mediator', 'Memento', 'Observer', 'State', 'Strategy', 'Template Method', 'Visitor', 'Interpreter', 'Evaluación'],
      },
    ],
  },
  {
    id: 'microservices',
    badge: 'MS',
    title: 'Patrones de microservicios',
    desc: 'Comunicación, resiliencia, gateway, CQRS, observabilidad y fundamentos de arquitectura distribuida.',
    intro: 'Patrones de arquitectura de microservicios con Java y Spring Cloud: comunicación, resiliencia, CQRS, gateway, seguridad y observabilidad.',
    completeText: 'Recorriste los patrones de microservicios: comunicación, resiliencia, CQRS, gateway y observabilidad.',
    level: 'Avanzado',
    requires: 'Spring Boot y APIs REST.',
    tags: ['Circuit Breaker', 'CQRS', 'API Gateway', 'Observabilidad'],
    modules: [
      {
        badge: 'M1', title: 'Fundamentos y Descomposición', offset: 0,
        desc: 'Qué son los microservicios, Bounded Context, DDD, patrones de descomposición y comunicación.',
        lessons: ['¿Qué son los Microservicios?', 'Bounded Context & DDD', 'Patrones de Descomposición', 'Comunicación síncrona vs asíncrona', 'API Design First', 'Desafíos y anti-patrones', 'Evaluación'],
        formerLessonSlugs: { 'challenges-anti-patrones': 'Desafíos y anti-patrones' },
      },
      {
        badge: 'M2', title: 'Comunicación entre Servicios', offset: 6,
        desc: 'REST, gRPC, Kafka, Event-Driven Architecture, Service Discovery y Load Balancing.',
        lessons: ['REST entre microservicios', 'gRPC & Protocol Buffers', 'Apache Kafka & Mensajería', 'Event-Driven Architecture', 'Service Discovery (Eureka)', 'Load Balancing (Spring Cloud)', 'Evaluación'],
      },
      {
        badge: 'M3', title: 'Resiliencia y Tolerancia a Fallos', offset: 12,
        desc: 'Circuit Breaker, Bulkhead, Retry, Timeout, Rate Limiting y Chaos Engineering.',
        lessons: ['Circuit Breaker con Resilience4j', 'Bulkhead Pattern', 'Retry & Fallback', 'Timeout Patterns', 'Rate Limiting', 'Chaos Engineering', 'Evaluación'],
      },
      {
        badge: 'M4', title: 'CQRS & Event Sourcing', offset: 18,
        desc: 'Command Query Responsibility Segregation, Event Sourcing, Sagas y Axon Framework.',
        lessons: ['CQRS Fundamentos', 'Command Side con Spring', 'Query Side y Proyecciones', 'Event Sourcing', 'Saga Pattern', 'Axon Framework', 'Evaluación'],
      },
      {
        badge: 'M5', title: 'API Gateway y Seguridad', offset: 24,
        desc: 'Spring Cloud Gateway, JWT centralizado, OAuth2, mTLS y Service Mesh.',
        lessons: ['API Gateway con Spring Cloud', 'JWT Centralizado', 'OAuth2 & OpenID Connect', 'mTLS entre servicios', 'Rate Limiting en Gateway', 'Service Mesh con Istio', 'Evaluación'],
      },
      {
        badge: 'M6', title: 'Observabilidad y Despliegue', offset: 30,
        desc: 'Distributed Tracing, ELK Stack, Prometheus, Grafana, Docker y Kubernetes.',
        lessons: ['Distributed Tracing (OpenTelemetry)', 'Logging centralizado (ELK)', 'Métricas con Prometheus & Grafana', 'Health Checks & Readiness', 'Docker Compose para microservicios', 'Kubernetes para microservicios', 'Evaluación'],
      },
    ],
  },
];

export const isEvalTitle = (lesson: string): boolean => /Evaluaci[oó]n/.test(lesson);

export const findCourse = (id: string): Course | undefined => COURSES.find((c) => c.id === id);

export function course(id: string): Course {
  const c = findCourse(id);
  if (!c) throw new Error(`Curso desconocido: ${id}`);
  return c;
}

export const courseRoute = (c: Course): string => `/${c.id}`;

export const moduleSlug = (m: CourseModule): string => slugify(m.title);

export function lessonPath(c: Course, m: number, l: number): string {
  const mod = c.modules[m];
  return `/${c.id}/${moduleSlug(mod)}/${slugify(mod.lessons[l])}`;
}

export function findLesson(c: Course, modSlug: string, lessonSlug: string): LessonRef | null {
  const m = c.modules.findIndex((x) => moduleSlug(x) === modSlug || x.formerSlugs?.includes(modSlug));
  if (m < 0) return null;
  const mod = c.modules[m];
  const wanted = mod.formerLessonSlugs?.[lessonSlug];
  const l = mod.lessons.findIndex((x) => slugify(x) === lessonSlug || x === wanted);
  return l < 0 ? null : { m, l };
}

export function allLessons(c: Course): LessonRef[] {
  return c.modules.flatMap((mod, m) => mod.lessons.map((_, l) => ({ m, l })));
}

export function courseStats(c: Course) {
  const all = c.modules.flatMap((m) => m.lessons);
  const evals = all.filter(isEvalTitle).length;
  return { modules: c.modules.length, lessons: all.length - evals, evals };
}

export const COURSE_TOTALS = {
  courses: COURSES.length,
  modules: COURSES.reduce((n, c) => n + c.modules.length, 0),
  lessons: COURSES.reduce((n, c) => n + courseStats(c).lessons, 0),
};
