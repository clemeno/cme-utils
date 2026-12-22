import { SYMBOLS_LENGTH } from '../constant/symbols-length.util.js'
import { SYMBOLS } from '../constant/symbols.util.js'
import type { numeric } from '../numeric.js'

/**
 * Converts a non-negative integer of any length from one base to another, both in 2..256 (symbols of `SYMBOLS`), without losing precision.
 * Throws on a base out of this range, and on a digit the base does not have.
 * @param _ - The number and the bases
 * @param _.from - The number to convert, written in base `base`
 * @param _.base - The base of `from`
 * @param _.toBase - The target base
 * @returns The number written in the target base, `'0'` for zero
 * @example
 * ```typescript
 * REBASE({ from: 255, base: 10, toBase: 16 }) // returns 'ff'
 * REBASE({ from: 'ff', base: 16, toBase: 2 }) // returns '11111111'
 * REBASE({ from: 0, base: 10, toBase: 2 }) // returns '0'
 * REBASE({ from: '18446744073709551615', base: 10, toBase: 16 }) // returns 'ffffffffffffffff'
 * REBASE({ from: 'z', base: 10, toBase: 2 }) // throws Invalid digit 'z' in 'z' for base 10
 * REBASE({ from: 5, base: 10, toBase: 1 }) // throws Invalid base 1: not an integer in 2..256
 * ```
 */
export function REBASE (_: { from: numeric, base: number, toBase: number }): string {
  const { from, base, toBase } = _

  for (const b of [base, toBase]) {
    // base 1 never shrinks the value, and would loop forever
    if (!Number.isInteger(b) || (b < 2) || (SYMBOLS_LENGTH < b)) {
      throw new Error(`Invalid base ${b}: not an integer in 2..${SYMBOLS_LENGTH}`)
    }
  }

  let value = 0n

  for (const digit of `${from}`) {
    const digitValue = SYMBOLS.indexOf(digit)

    if ((digitValue === -1) || (base <= digitValue)) {
      throw new Error(`Invalid digit '${digit}' in '${from}' for base ${base}`)
    }

    value = (value * BigInt(base)) + BigInt(digitValue)
  }

  let res = ''

  while (0n < value) {
    res = `${SYMBOLS[Number(value % BigInt(toBase))]}${res}`
    value /= BigInt(toBase)
  }

  return (res === '') ? '0' : res
}
