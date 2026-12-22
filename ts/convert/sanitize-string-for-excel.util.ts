import { IS_NUMERIC } from '../number/is-numeric.util.js'

/**
 * Cleans a string for an Excel cell: removes accents (NFKD), drops the characters outside a safe set, and collapses whitespace into single spaces.
 * A text Excel would run as a formula (it starts with `-` or `@`, and is not a number) is prefixed with `'`.
 * @param s - The string to sanitize
 * @returns The sanitized string; characters outside the safe set (such as CJK) are dropped
 * @example
 * ```typescript
 * SANITIZE_STRING_FOR_EXCEL('Café\tau  lait') // returns 'Cafe au lait'
 * SANITIZE_STRING_FOR_EXCEL('日本') // returns ''
 * SANITIZE_STRING_FOR_EXCEL('@SUM(A1)') // returns '\'@SUM(A1)'
 * SANITIZE_STRING_FOR_EXCEL('-5') // returns '-5'
 * SANITIZE_STRING_FOR_EXCEL('') // returns ''
 * ```
 */
export function SANITIZE_STRING_FOR_EXCEL (s: string): string {
  const text = s.normalize('NFKD').replace(/[^\w\s-,_!?[\](){};'"<>.@|\\/]+/gi, '').replace(/[\n\t\s]+/gi, ' ')

  // = and + start a formula too, but the safe set drops them
  return (/^[-@]/.test(text) && !IS_NUMERIC(text)) ? `'${text}` : text
}
