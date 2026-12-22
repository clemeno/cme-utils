import { describe, expect, it } from 'bun:test'
import { NORMALIZE_BASE_64 } from '../../ts/convert/normalize-base-64.util.js'

describe(
  'NORMALIZE_BASE_64',
  () => {
    const testCases: Array<{ name: string, base64: string, expected: string }> = [
      { name: 'empty string', base64: '', expected: '' },
      { name: 'padding is dropped', base64: 'SGk=', expected: 'SGk' },
      { name: 'double padding is dropped', base64: 'SA==', expected: 'SA' },
      { name: 'every - and _ becomes + and /', base64: '-_-_', expected: '+/+/' },
      { name: 'whitespace is dropped', base64: ' SG\r\nk= ', expected: 'SGk' },
      { name: 'character out of the alphabet → empty string', base64: 'SGk!', expected: '' },
      { name: 'one digit left over → empty string', base64: 'SGkSG', expected: '' },
      { name: 'three padding characters → empty string', base64: 'S===', expected: '' },
    ]

    it.each(testCases)(
      '$name',
      ({ base64, expected }) => {
        expect(NORMALIZE_BASE_64(base64)).toBe(expected)
      }
    )
  }
)
