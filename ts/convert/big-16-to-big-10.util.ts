import { IS_SET } from '../check/is-set.util.js'
import type { numeric } from '../numeric.js'

/**
 * Converts a big hexadecimal integer (any length, with or without a `0x` prefix) into a decimal string, without losing precision.
 * @param _s - The hexadecimal integer, as a string or a number
 * @returns The decimal string, or an empty string when the input is not made of hexadecimal digits
 * @example
 * ```typescript
 * BIG_16_TO_BIG_10('ff') // returns '255'
 * BIG_16_TO_BIG_10('10000000000000000') // returns '18446744073709551616'
 * BIG_16_TO_BIG_10('fg') // returns ''
 * BIG_16_TO_BIG_10('') // returns ''
 * BIG_16_TO_BIG_10(null) // returns ''
 * ```
 */
export function BIG_16_TO_BIG_10 (_s: numeric | null | undefined): string {
  const input = IS_SET(_s) ? `${_s}` : ''

  return /^(?:0x)?[0-9a-f]+$/i.test(input) ? BigInt(`0x${input.replace(/^0x/i, '')}`).toString() : ''
}
