import type { numeric } from '../numeric.js'

/**
 * Adds two big non-negative decimal integers without losing precision.
 * @param _ - The two addends
 * @param _.x - The first addend, a digit string or a number
 * @param _.y - The second addend, a digit string or a number
 * @returns The sum as a decimal string, or an empty string when an addend is not made of digits
 * @example
 * ```typescript
 * BIG_ADD_10({ x: '999', y: '1' }) // returns '1000'
 * BIG_ADD_10({ x: 5, y: 7 }) // returns '12'
 * BIG_ADD_10({ x: '18446744073709551616', y: '18446744073709551616' }) // returns '36893488147419103232'
 * BIG_ADD_10({ x: 'abc', y: '1' }) // returns ''
 * ```
 */
export function BIG_ADD_10 (_: { x: numeric, y: numeric }): string {
  const { x, y } = _

  return [x, y].every(v => /^\d+$/.test(`${v}`)) ? (BigInt(x) + BigInt(y)).toString() : ''
}
