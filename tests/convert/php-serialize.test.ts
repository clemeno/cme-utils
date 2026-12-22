import { describe, expect, it } from 'bun:test'
import { FROM_PHP_UNSERIALIZE, TO_PHP_SERIALIZE, TO_UTF8_DECODED } from '../../ts/convert/php-serialize.util.js'

describe(
  'TO_PHP_SERIALIZE',
  () => {
    const testCases: Array<{ name: string, input: unknown, expected: string }> = [
      { name: 'null', input: null, expected: 'N;' },
      { name: 'boolean true', input: true, expected: 'b:1;' },
      { name: 'boolean false', input: false, expected: 'b:0;' },
      { name: 'integer', input: 42, expected: 'i:42;' },
      { name: 'negative integer', input: -7, expected: 'i:-7;' },
      { name: 'float', input: 3.14, expected: 'd:3.14;' },
      { name: 'empty string', input: '', expected: 's:0:"";' },
      { name: 'ascii string', input: 'hello', expected: 's:5:"hello";' },
      { name: 'empty array', input: [], expected: 'a:0:{}' },
      { name: 'indexed array', input: [1, 'two'], expected: 'a:2:{i:0;i:1;i:1;s:3:"two";}' },
      { name: 'array with a null, which keeps its place', input: [1, null, 3], expected: 'a:3:{i:0;i:1;i:1;N;i:2;i:3;}' },
      { name: 'object with undefined and function values, which are omitted', input: { a: undefined, b: () => 1, c: 1 }, expected: 'a:1:{s:1:"c";i:1;}' },
      { name: 'object with integer-like keys: 007 stays a string', input: { 7: 'a', '007': 'b' }, expected: 'a:2:{i:7;s:1:"a";s:3:"007";s:1:"b";}' },
      { name: 'object with an integer key too large to be exact', input: { '9007199254740993': 1 }, expected: 'a:1:{s:16:"9007199254740993";i:1;}' },
      { name: 'Infinity', input: Infinity, expected: 'd:INF;' },
      { name: '-Infinity', input: -Infinity, expected: 'd:-INF;' },
      { name: 'NaN', input: NaN, expected: 'd:NAN;' },
      { name: 'integer past 64 bits, a PHP float', input: 1e21, expected: 'd:1e+21;' },
      { name: 'plain object', input: { a: 1, b: 'x' }, expected: 'a:2:{s:1:"a";i:1;s:1:"b";s:1:"x";}' },
      // eslint-disable-next-line no-new-wrappers
      { name: 'boxed boolean', input: new Boolean(true), expected: 'b:1;' },
      // eslint-disable-next-line no-new-wrappers
      { name: 'boxed number', input: new Number(7), expected: 'i:7;' },
      { name: 'string with 2-byte UTF-8 char', input: 'é', expected: 's:2:"é";' },
      { name: 'string with 3-byte UTF-8 char', input: '€', expected: 's:3:"€";' },
      { name: 'string with 4-byte UTF-8 char (surrogate pair counts 4 bytes)', input: 'a😀b', expected: 's:6:"a😀b";' },
      { name: 'function', input: Number.isNaN, expected: ';' },
      { name: 'object without constructor (Object.create(null))', input: Object.assign(Object.create(null) as object, { x: 1 }), expected: 'a:1:{s:1:"x";i:1;}' },
    ]

    it.each(testCases)(
      '$name',
      ({ input, expected }) => {
        expect(TO_PHP_SERIALIZE(input)).toBe(expected)
      }
    )
  }
)

describe(
  'FROM_PHP_UNSERIALIZE',
  () => {
    const testCases: Array<{ name: string, input: string, expected: unknown }> = [
      { name: 'null', input: 'N;', expected: null },
      { name: 'boolean true', input: 'b:1;', expected: true },
      { name: 'boolean false', input: 'b:0;', expected: false },
      { name: 'integer', input: 'i:42;', expected: 42 },
      { name: 'negative integer', input: 'i:-7;', expected: -7 },
      { name: 'float', input: 'd:3.14;', expected: 3.14 },
      { name: 'empty string', input: 's:0:"";', expected: '' },
      { name: 'ascii string', input: 's:5:"hello";', expected: 'hello' },
      { name: 'string with 2-byte UTF-8 char', input: 's:2:"é";', expected: 'é' },
      { name: 'string with 3-byte UTF-8 char', input: 's:3:"€";', expected: '€' },
      { name: 'string with 4-byte UTF-8 char (surrogate pair)', input: 's:6:"a😀b";', expected: 'a😀b' },
      { name: 'indexed array', input: 'a:2:{i:0;i:1;i:1;s:3:"two";}', expected: { 0: 1, 1: 'two' } },
      { name: 'infinite float', input: 'd:INF;', expected: Infinity },
      { name: 'negative infinite float', input: 'd:-INF;', expected: -Infinity },
      { name: 'object with string key', input: 'a:1:{s:3:"foo";i:42;}', expected: { foo: 42 } },
      { name: 'nested array', input: 'a:1:{i:0;a:2:{i:0;i:1;i:1;i:2;}}', expected: { 0: { 0: 1, 1: 2 } } },
      { name: 'non-ASCII string inside array keeps the next entry offset right', input: 'a:2:{i:0;s:5:"café";i:1;i:2;}', expected: { 0: 'café', 1: 2 } },
    ]

    it.each(testCases)(
      '$name',
      ({ input, expected }) => {
        expect(FROM_PHP_UNSERIALIZE(input)).toEqual(expected)
      }
    )

    it(
      'reads a __proto__ key as plain data',
      () => {
        const result = FROM_PHP_UNSERIALIZE('a:1:{s:9:"__proto__";a:1:{s:5:"admin";b:1;}}') as Record<string, unknown>

        expect(Object.keys(result)).toEqual(['__proto__'])
        expect(result['admin']).toBeUndefined()
      }
    )

    it(
      'reads NAN as NaN',
      () => {
        expect(FROM_PHP_UNSERIALIZE('d:NAN;')).toBeNaN()
      }
    )

    const errorCases: Array<{ name: string, input: string, expectedMessage: string }> = [
      { name: 'unknown type token', input: 'x:1;', expectedMessage: 'PHP unserialize: unknown data type \'x\'' },
      { name: 'unexpected end of data', input: 'i:42', expectedMessage: 'PHP unserialize: unexpected end of data' },
      { name: 'declared string length longer than the data', input: 's:10:"abc";', expectedMessage: 'PHP unserialize: string length mismatch' },
    ]

    it.each(errorCases)(
      'throws on $name',
      ({ input, expectedMessage }) => {
        expect(() => FROM_PHP_UNSERIALIZE(input)).toThrow(expectedMessage)
      }
    )
  }
)

describe(
  'Round-trip TO_PHP_SERIALIZE → FROM_PHP_UNSERIALIZE',
  () => {
    const roundTripCases: Array<{ name: string, input: null | boolean | number | string }> = [
      { name: 'null', input: null },
      { name: 'boolean true', input: true },
      { name: 'boolean false', input: false },
      { name: 'integer', input: 42 },
      { name: 'float', input: 1.5 },
      { name: 'empty string', input: '' },
      { name: 'ascii string', input: 'hello world' },
      { name: '2-byte UTF-8 string', input: 'café' },
      { name: '3-byte UTF-8 string', input: '10 €, 日本' },
      { name: '4-byte UTF-8 string', input: 'a😀b' },
    ]

    it.each(roundTripCases)(
      '$name',
      ({ input }) => {
        expect(FROM_PHP_UNSERIALIZE(TO_PHP_SERIALIZE(input))).toBe(input)
      }
    )
  }
)

describe(
  'TO_UTF8_DECODED',
  () => {
    const testCases: Array<{ name: string, input: string, expected: string }> = [
      { name: 'empty string', input: '', expected: '' },
      { name: 'ascii only', input: 'hello', expected: 'hello' },
      { name: '2-byte UTF-8 sequence (é)', input: String.fromCharCode(0xC3, 0xA9), expected: 'é' },
      { name: '3-byte UTF-8 sequence (€)', input: String.fromCharCode(0xE2, 0x82, 0xAC), expected: '€' },
      { name: '4-byte UTF-8 sequence (😀)', input: String.fromCharCode(0xF0, 0x9F, 0x98, 0x80), expected: '😀' },
      { name: 'byte-string of a whole serialized value → decoded input for FROM_PHP_UNSERIALIZE', input: Buffer.from('s:5:"café";', 'utf8').toString('latin1'), expected: 's:5:"café";' },
    ]

    it.each(testCases)(
      '$name',
      ({ input, expected }) => {
        expect(TO_UTF8_DECODED(input)).toBe(expected)
      }
    )
  }
)
