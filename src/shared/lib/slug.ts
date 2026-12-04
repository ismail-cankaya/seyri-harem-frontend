const TURKISH: Record<string, string> = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' }

/** URL part from a title: "Ocak Umresi 2027" → "ocak-umresi-2027". */
export function slugify(title: string): string {
  return title
    .toLocaleLowerCase('tr')
    .replace(/[çğıöşü]/g, (char) => TURKISH[char] ?? char)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/** Lower-case letters, digits and single hyphens, as `slugify` writes them. */
export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
