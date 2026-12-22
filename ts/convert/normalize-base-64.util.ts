/**
 * Normalizes a base 64 string into the standard alphabet (`+` and `/`) without padding, which `Buffer` and `atob` both read the same way.
 * The URL alphabet (`-` and `_`), missing padding and whitespace are accepted.
 * @param base64 - The base 64 string
 * @returns The normalized string, or an empty string when the input is not valid base 64
 * @example
 * ```typescript
 * NORMALIZE_BASE_64('SGk=') // returns 'SGk'
 * NORMALIZE_BASE_64('-_8') // returns '+/8'
 * NORMALIZE_BASE_64('SGk!') // returns ''
 * NORMALIZE_BASE_64('') // returns ''
 * ```
 */
export function NORMALIZE_BASE_64 (base64: string): string {
  const digits = base64.replace(/\s+/g, '').replace(/={1,2}$/, '').replace(/-/g, '+').replace(/_/g, '/')

  // 4 digits hold 3 bytes: a single digit left over holds none
  return (/^[A-Za-z0-9+/]*$/.test(digits) && ((digits.length % 4) !== 1)) ? digits : ''
}
