import { describe, expect, it } from 'bun:test'
import { BASE64_TO_HEX } from '../../ts/convert/base64-to-hex.util.js'
import { HEX_TO_BASE64 } from '../../ts/convert/hex-to-base64.util.js'

describe(
  'HEX_TO_BASE64 (fallback — no Buffer)',
  () => {
    const testCases: Array<{ name: string, hex: string, expected: string }> = [
      { name: 'empty hex', hex: '', expected: '' },
      { name: 'hex for "Hello"', hex: '48656c6c6f', expected: 'SGVsbG8=' },
      { name: 'single zero byte', hex: '00', expected: 'AA==' },
      { name: 'single ff byte', hex: 'ff', expected: '/w==' },
    ]

    it.each(testCases)(
      '$name → "$expected"',
      ({ hex, expected }) => {
        expect(HEX_TO_BASE64({ Buffer: undefined, hex })).toBe(expected)
      }
    )
  }
)

describe(
  'BASE64_TO_HEX (fallback — no Buffer)',
  () => {
    const testCases: Array<{ name: string, base64: string, expected: string }> = [
      { name: 'empty base64', base64: '', expected: '' },
      { name: 'base64 of "Hello"', base64: 'SGVsbG8=', expected: '48656c6c6f' },
      { name: 'single zero byte', base64: 'AA==', expected: '00' },
      { name: 'single ff byte', base64: '/w==', expected: 'ff' },
    ]

    it.each(testCases)(
      '$name → "$expected"',
      ({ base64, expected }) => {
        expect(BASE64_TO_HEX({ Buffer: undefined, base64 })).toBe(expected)
      }
    )
  }
)

describe(
  'HEX_TO_BASE64',
  () => {
    const testCases: Array<{ name: string, hex: string, expected: string }> = [
      { name: 'empty hex', hex: '', expected: '' },
      { name: 'hex for "Hello"', hex: '48656c6c6f', expected: 'SGVsbG8=' },
      { name: 'single zero byte', hex: '00', expected: 'AA==' },
      { name: 'single ff byte', hex: 'ff', expected: '/w==' },
      { name: 'three zero bytes', hex: '000000', expected: 'AAAA' },
    ]

    it.each(testCases)(
      '$name → "$expected"',
      ({ hex, expected }) => {
        expect(HEX_TO_BASE64({ Buffer, hex })).toBe(expected)
      }
    )
  }
)

describe(
  'BASE64_TO_HEX',
  () => {
    const testCases: Array<{ name: string, base64: string, expected: string }> = [
      { name: 'empty base64', base64: '', expected: '' },
      { name: 'base64 of "Hello"', base64: 'SGVsbG8=', expected: '48656c6c6f' },
      { name: 'single zero byte', base64: 'AA==', expected: '00' },
      { name: 'single ff byte', base64: '/w==', expected: 'ff' },
      { name: 'three zero bytes', base64: 'AAAA', expected: '000000' },
    ]

    it.each(testCases)(
      '$name → "$expected"',
      ({ base64, expected }) => {
        expect(BASE64_TO_HEX({ Buffer, base64 })).toBe(expected)
      }
    )

    it('is the inverse of HEX_TO_BASE64', () => {
      const originalHex = '48656c6c6f'
      const base64 = HEX_TO_BASE64({ Buffer, hex: originalHex })
      expect(BASE64_TO_HEX({ Buffer, base64 })).toBe(originalHex)
    })
  }
)

describe(
  'HEX_TO_BASE64 on invalid hex, with Buffer and with btoa',
  () => {
    // both stop at the first pair that is not two hex digits
    const invalidHexCases: Array<{ name: string, hex: string, expected: string }> = [
      { name: 'no hex digit', hex: 'zz', expected: '' },
      { name: 'a bad pair after a good one', hex: '48zz', expected: 'SA==' },
      { name: 'an odd last digit', hex: '486', expected: 'SA==' },
      { name: 'a pair with one hex digit', hex: '4g', expected: '' },
      { name: 'a sign', hex: '-1', expected: '' },
    ]
    const sourceList: Array<{ name: string, Buffer: typeof Buffer | undefined }> = [
      { name: 'Buffer', Buffer },
      { name: 'btoa', Buffer: undefined },
    ]

    it.each(sourceList.flatMap(source => invalidHexCases.map(invalidHex => ({ ...invalidHex, name: `${source.name}: ${invalidHex.name}`, Buffer: source.Buffer }))))(
      '$name → "$expected"',
      ({ Buffer, hex, expected }) => {
        expect(HEX_TO_BASE64({ Buffer, hex })).toBe(expected)
      }
    )
  }
)

describe(
  'HEX_TO_BASE64 and BASE64_TO_HEX with a Buffer that throws',
  () => {
    // a given Buffer that throws lets its error through: btoa and atob replace a missing Buffer only
    const brokenBuffer = { from: () => { throw new Error('Buffer broke') } }

    it.each<{ name: string, convert: () => string }>([
      { name: 'HEX_TO_BASE64', convert: () => HEX_TO_BASE64({ Buffer: brokenBuffer, hex: '48' }) },
      { name: 'BASE64_TO_HEX', convert: () => BASE64_TO_HEX({ Buffer: brokenBuffer, base64: 'SA==' }) },
    ])(
      '$name throws the error of the Buffer',
      ({ convert }) => {
        expect(convert).toThrow(new Error('Buffer broke'))
      }
    )
  }
)

describe(
  'BASE64_TO_HEX, with Buffer and with atob',
  () => {
    const base64Cases: Array<{ name: string, base64: string, expected: string }> = [
      { name: 'the URL alphabet', base64: '-_8', expected: 'fbff' },
      { name: 'the standard alphabet', base64: '+/8=', expected: 'fbff' },
      { name: 'missing padding', base64: 'SGk', expected: '4869' },
      { name: 'line breaks', base64: 'SG\r\nk=\n', expected: '4869' },
      { name: 'a character out of the alphabet', base64: 'SGk!', expected: '' },
      { name: 'a digit left over', base64: 'SGkSG', expected: '' },
      { name: 'padding in the middle', base64: 'SA==SA==', expected: '' },
    ]
    const sourceList: Array<{ name: string, Buffer: typeof Buffer | undefined }> = [
      { name: 'Buffer', Buffer },
      { name: 'atob', Buffer: undefined },
    ]

    it.each(sourceList.flatMap(source => base64Cases.map(base64Case => ({ ...base64Case, name: `${source.name}: ${base64Case.name}`, Buffer: source.Buffer }))))(
      '$name → "$expected"',
      ({ Buffer, base64, expected }) => {
        expect(BASE64_TO_HEX({ Buffer, base64 })).toBe(expected)
      }
    )
  }
)
