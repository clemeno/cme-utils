import { describe, expect, it } from 'bun:test'
import { REBASE } from '../../ts/convert/rebase.util.js'

describe(
  'REBASE',
  () => {
    const testCases: Array<{ name: string, from: string, base: number, toBase: number, expected: string }> = [
      { name: '0 base 10 → base 16', from: '0', base: 10, toBase: 16, expected: '0' },
      { name: '10 base 10 → base 16 (a)', from: '10', base: 10, toBase: 16, expected: 'a' },
      { name: 'ff base 16 → base 10 (255)', from: 'ff', base: 16, toBase: 10, expected: '255' },
      { name: '10 base 16 → base 10 (16)', from: '10', base: 16, toBase: 10, expected: '16' },
      { name: '1111 base 2 → base 10 (15)', from: '1111', base: 2, toBase: 10, expected: '15' },
      { name: '15 base 10 → base 2 (1111)', from: '15', base: 10, toBase: 2, expected: '1111' },
      { name: '255 base 10 → base 16 (ff)', from: '255', base: 10, toBase: 16, expected: 'ff' },
      { name: 'an integer past MAX_SAFE_INTEGER stays exact', from: '18446744073709551615', base: 10, toBase: 16, expected: 'ffffffffffffffff' },
      { name: 'Z base 62 → base 10 (61)', from: 'Z', base: 62, toBase: 10, expected: '61' },
      { name: 'a base 16 → base 10 (10)', from: 'a', base: 16, toBase: 10, expected: '10' },
    ]

    it.each(testCases)(
      '$name',
      ({ from, base, toBase, expected }) => {
        expect(REBASE({ from, base, toBase })).toBe(expected)
      }
    )

    const errorCases: Array<{ name: string, from: string, base: number, toBase: number, expectedMessage: string }> = [
      { name: 'a digit the base does not have', from: 'g', base: 16, toBase: 10, expectedMessage: 'Invalid digit \'g\' in \'g\' for base 16' },
      { name: 'a character no base has', from: '1-', base: 16, toBase: 10, expectedMessage: 'Invalid digit \'-\' in \'1-\' for base 16' },
      { name: 'target base 1, which would never end', from: '5', base: 10, toBase: 1, expectedMessage: 'Invalid base 1: not an integer in 2..256' },
      { name: 'source base 0', from: '0', base: 0, toBase: 10, expectedMessage: 'Invalid base 0: not an integer in 2..256' },
      { name: 'a base with decimals', from: '5', base: 10, toBase: 2.5, expectedMessage: 'Invalid base 2.5: not an integer in 2..256' },
      { name: 'a base with more symbols than exist', from: '5', base: 257, toBase: 10, expectedMessage: 'Invalid base 257: not an integer in 2..256' },
    ]

    it.each(errorCases)(
      'throws on $name',
      ({ from, base, toBase, expectedMessage }) => {
        expect(() => REBASE({ from, base, toBase })).toThrow(new Error(expectedMessage))
      }
    )
  }
)
