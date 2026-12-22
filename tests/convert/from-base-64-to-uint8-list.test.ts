import { describe, expect, it } from 'bun:test'
import { FROM_BASE_64_TO_UINT8_LIST } from '../../ts/convert/from-base-64-to-uint8-list.util.js'

describe(
  'FROM_BASE_64_TO_UINT8_LIST',
  () => {
    const testCases: Array<{ name: string, base64: string, expected: number[] }> = [
      { name: 'empty base64', base64: '', expected: [] },
      { name: 'base64 for "Hello"', base64: 'SGVsbG8=', expected: [72, 101, 108, 108, 111] },
      { name: 'single zero byte', base64: 'AA==', expected: [0] },
      { name: 'single 0xff byte', base64: '/w==', expected: [255] },
      { name: 'three zero bytes', base64: 'AAAA', expected: [0, 0, 0] },
      { name: 'URL alphabet', base64: '-_8', expected: [251, 255] },
      { name: 'invalid base64 chars give empty array, as without Buffer', base64: 'SGk!', expected: [] },
      { name: 'base64 for [1, 2, 3]', base64: Buffer.from([1, 2, 3]).toString('base64'), expected: [1, 2, 3] },
    ]

    it.each(testCases)(
      '$name → $expected',
      ({ base64, expected }) => {
        expect(FROM_BASE_64_TO_UINT8_LIST({ Buffer, base64 })).toEqual(expected)
      }
    )

    it('returns a plain array (not Uint8Array)', () => {
      const result = FROM_BASE_64_TO_UINT8_LIST({ Buffer, base64: 'AA==' })
      expect(Array.isArray(result)).toBe(true)
    })
  }
)

describe(
  'FROM_BASE_64_TO_UINT8_LIST (fallback — no Buffer)',
  () => {
    const testCases: Array<{ name: string, base64: string, expected: number[] }> = [
      { name: 'empty base64', base64: '', expected: [] },
      { name: 'base64 for "Hello"', base64: 'SGVsbG8=', expected: [72, 101, 108, 108, 111] },
      { name: 'single zero byte', base64: 'AA==', expected: [0] },
      { name: 'single 0xff byte', base64: '/w==', expected: [255] },
      { name: 'three zero bytes', base64: 'AAAA', expected: [0, 0, 0] },
      { name: 'URL alphabet', base64: '-_8', expected: [251, 255] },
      // '#' is outside the base64 alphabet
      { name: 'invalid base64 chars give empty array', base64: '###', expected: [] },
    ]

    it.each(testCases)(
      '$name → $expected',
      ({ base64, expected }) => {
        expect(FROM_BASE_64_TO_UINT8_LIST({ Buffer: undefined, base64 })).toEqual(expected)
      }
    )

    it('throws the error of a given Buffer that throws, instead of falling back to atob', () => {
      const brokenBuffer = { from: () => { throw new Error('Buffer broke') } }
      expect(() => FROM_BASE_64_TO_UINT8_LIST({ Buffer: brokenBuffer, base64: 'SA==' })).toThrow(new Error('Buffer broke'))
    })
  }
)
