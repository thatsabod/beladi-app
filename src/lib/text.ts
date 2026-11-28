/**
 * Loose Arabic matching for search: ignores hamza/alef variants, taa marbuta,
 * alef maqsura, tatweel and diacritics, so "فلتر" finds "فِلتر" and
 * "اطار" finds "إطار".
 */
export function normalizeArabic(s: string): string {
  return s
    .replace(/[ً-ٰٟ]/g, '')
    .replace(/ـ/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
}

export function arabicIncludes(haystack: string, needle: string): boolean {
  const n = normalizeArabic(needle)
  return !n || normalizeArabic(haystack).includes(n)
}
