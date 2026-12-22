import { describe, expect, it } from 'bun:test'
import { TO_CSV_VALUE } from '../../ts/convert/to-csv-value.util.js'

describe(
  'TO_CSV_VALUE',
  () => {
    const testCases: Array<{ name: string, input: unknown, expected: string }> = [
      { name: '123', input: 123, expected: '123' },
      { name: '123.45', input: 123.45, expected: '123.45' },
      { name: '0', input: 0, expected: '0' },
      { name: '-123', input: -123, expected: '-123' },
      { name: '"hello"', input: 'hello', expected: '"hello"' },
      { name: '"hello,world"', input: 'hello,world', expected: '"hello,world"' },
      { name: 'double quotes, doubled', input: 'hello "world"', expected: '"hello ""world"""' },
      { name: 'a line break, kept in the quotes', input: 'line1\nline2', expected: '"line1\nline2"' },
      { name: 'a backslash, kept as is', input: 'C:\\temp', expected: '"C:\\temp"' },
      { name: 'a formula starting with =', input: '=1+1', expected: '"\'=1+1"' },
      { name: 'a formula starting with +', input: '+1+cmd', expected: '"\'+1+cmd"' },
      { name: 'a formula starting with -', input: '-1+cmd', expected: '"\'-1+cmd"' },
      { name: 'a formula starting with @', input: '@SUM(A1)', expected: '"\'@SUM(A1)"' },
      { name: 'a formula behind a tab', input: '\t=1+1', expected: '"\'\t=1+1"' },
      { name: 'a formula given by toString()', input: { toString: () => '=1+1' }, expected: '"\'=1+1"' },
      { name: 'a negative numeric string, no formula', input: '-12.5', expected: '"-12.5"' },
      { name: 'an = inside the text, no formula', input: 'a=1', expected: '"a=1"' },
      { name: 'object with toString()', input: { toString: () => 'custom string', value: 42 }, expected: '"custom string"' },
      { name: 'plain object { a: 1 }', input: { a: 1 }, expected: '"[object Object]"' },
      { name: 'null', input: null, expected: '' },
      { name: 'undefined', input: undefined, expected: '' },
      { name: 'NaN', input: NaN, expected: '"NaN"' },
      { name: 'true', input: true, expected: '"true"' },
      { name: 'false', input: false, expected: '"false"' },
    ]

    it.each(testCases)(
      'TO_CSV_VALUE($name)',
      ({ input, expected }) => {
        expect(TO_CSV_VALUE(input)).toBe(expected)
      }
    )
  }
)
