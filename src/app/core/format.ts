export function formatDate(iso: string, month: 'short' | 'long' = 'short'): string {
  return new Intl.DateTimeFormat('es-PE', { day: 'numeric', month, year: 'numeric', timeZone: 'UTC' }).format(new Date(iso));
}

/** Convierte un texto en un fragmento de URL: minúsculas, sin tildes y con guiones. */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}
