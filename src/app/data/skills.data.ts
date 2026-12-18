// Datos del perfil para «Sobre mí». Solo hechos profesionales: nada de datos personales.
// Los clientes del sector bancario no se nombran.

export interface Job {
  company: string;
  role: string;
  years: string;
}

/** Inicio de la experiencia profesional, para calcular los años sin dejarlos desactualizados. */
export const CAREER_START = new Date(2020, 2, 1);

export const yearsOfExperience = (today = new Date()): number => {
  const months = (today.getFullYear() - CAREER_START.getFullYear()) * 12 + today.getMonth() - CAREER_START.getMonth();
  return Math.floor(months / 12);
};

/** Lo que uso a diario, no todo lo que he tocado alguna vez. */
export const MAIN_STACK = ['Java 21', 'Spring Boot', 'Spring WebFlux', 'OpenAPI', 'Azure Kubernetes Service', 'Azure DevOps', 'SQL Server', 'JUnit 5', 'Angular'];

export const JOBS: Job[] = [
  { company: 'Encora', role: 'Desarrollador Java', years: '2025 – hoy' },
  { company: 'NTT DATA', role: 'Desarrollador Java', years: '2022 – 2025' },
  { company: 'SISTINCON', role: 'Desarrollador full-stack', years: '2020 – 2022' },
];
