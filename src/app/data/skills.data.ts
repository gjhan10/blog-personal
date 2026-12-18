// Datos del perfil para «Sobre mí». Solo hechos profesionales: nada de datos personales.
// Los clientes del sector bancario no se nombran.

export interface Job {
  company: string;
  role: string;
  years: string;
  what: string;
}

/** Inicio de la experiencia profesional, para calcular los años sin dejarlos desactualizados. */
export const CAREER_START = new Date(2020, 2, 1);

export const yearsOfExperience = (today = new Date()): number => {
  const months = (today.getFullYear() - CAREER_START.getFullYear()) * 12 + today.getMonth() - CAREER_START.getMonth();
  return Math.floor(months / 12);
};

/** Lo que uso a diario, no todo lo que he tocado alguna vez. */
export const MAIN_STACK = ['Java 21', 'Spring Boot', 'Spring WebFlux', 'RxJava', 'OpenAPI', 'Kubernetes', 'Docker', 'SQL Server', 'Redis', 'Angular'];

/** Del más antiguo al actual: la línea de tiempo se lee de izquierda a derecha. */
export const JOBS: Job[] = [
  { company: 'SISTINCON', role: 'Desarrollador full-stack', years: '2020 – 2022', what: 'Facturación electrónica con SUNAT y un sistema para lavandería industrial.' },
  { company: 'NTT DATA', role: 'Desarrollador Java', years: '2022 – 2025', what: 'APIs de Open Banking, del contrato al monitoreo en Azure.' },
  { company: 'Encora', role: 'Desarrollador Java', years: '2025 – hoy', what: 'APIs reactivas para los clientes de una entidad bancaria.' },
];
