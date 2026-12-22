import { IS_SET } from '../check/is-set.util.js'
import type { numeric } from '../numeric.js'

/**
 * Converts a big decimal integer (digits only, any length) into a hexadecimal string, without losing precision.
 * @param _s - The decimal integer, as a string or a number
 * @returns The lowercase hexadecimal string, or an empty string when the input is not made of digits
 * @example
 * ```typescript
 * BIG_10_TO_BIG_16('255') // returns 'ff'
 * BIG_10_TO_BIG_16('18446744073709551616') // returns '10000000000000000'
 * BIG_10_TO_BIG_16('0') // returns '0'
 * BIG_10_TO_BIG_16('abc') // returns ''
 * BIG_10_TO_BIG_16(null) // returns ''
 * ```
 */
export function BIG_10_TO_BIG_16 (_s: numeric | null | undefined): string {
  const input = IS_SET(_s) ? `${_s}` : ''

  return /^\d+$/.test(input) ? BigInt(input).toString(16) : ''
}
