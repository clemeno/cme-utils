import { IS_AN_ARRAY_AND_NOT_EMPTY } from '../array/is-an-array-and-not-empty.util.js'
import { IS_NULL } from '../check/is-null.util.js'
import { IS_ON } from '../check/is-on.util.js'
import { IS_SET } from '../check/is-set.util.js'
import { IS_UNDEFINED } from '../check/is-undefined.util.js'
import { IS_A_STRING_AND_NOT_EMPTY } from '../string/is-a-string-and-not-empty.util.js'
import { TO_NUMBER } from './to-number.util.js'
import { TO_STRING } from './to-string.util.js'

const _PRIMITIVE_CONSTRUCTOR_TYPES = ['boolean', 'number', 'string', 'array'] as const

const _DTYPE_CONVERTERS: Partial<Record<string, (x: string) => unknown>> = {
  i: (x: string): number => parseInt(x, 10),
  b: (x: string): boolean => parseInt(x, 10) !== 0,
  // PHP writes INF, -INF and NAN
  d: (x: string): number => parseFloat(x.replace('INF', 'Infinity')),
}

/**
 * Serializes a JavaScript value to a PHP `serialize()` compatible string.
 * Handles null, boolean, number (int/float), string, arrays, and plain objects.
 * Functions are omitted (serialized as an empty string), and so are the `undefined` values of an array or object; the `null` ones are kept.
 * @param mixedValue - The value to serialize
 * @returns PHP-serialized string representation
 * @example
 * ```typescript
 * TO_PHP_SERIALIZE(null)              // returns 'N;'
 * TO_PHP_SERIALIZE(true)              // returns 'b:1;'
 * TO_PHP_SERIALIZE(42)                // returns 'i:42;'
 * TO_PHP_SERIALIZE(3.14)              // returns 'd:3.14;'
 * TO_PHP_SERIALIZE('hello')           // returns 's:5:"hello";'
 * TO_PHP_SERIALIZE([1, 'two'])        // returns 'a:2:{i:0;i:1;i:1;s:3:"two";}'
 * TO_PHP_SERIALIZE({ a: 1 })          // returns 'a:1:{s:1:"a";i:1;}'
 * TO_PHP_SERIALIZE([1, null])         // returns 'a:2:{i:0;i:1;i:1;N;}'
 * TO_PHP_SERIALIZE(Infinity)          // returns 'd:INF;'
 * TO_PHP_SERIALIZE([])                // returns 'a:0:{}'
 * TO_PHP_SERIALIZE(undefined)         // returns 'N;'
 * ```
 */
export function TO_PHP_SERIALIZE (mixedValue: unknown): string {
  function _utf8Size (str: string): number {
    return new TextEncoder().encode(str).length
  }

  function _getType (inp: unknown): string {
    let type: string = IS_NULL(inp) ? 'null' : typeof inp
    let match

    if (IS_SET(inp) && (type === 'object')) {
      const inpObj = inp as Record<string, unknown>

      if (!IS_ON(inpObj['constructor'])) {
        type = 'object'
      } else {
        let cons = TO_STRING(inpObj['constructor'])

        match = cons.match(/(\w+)\(/)

        if (IS_AN_ARRAY_AND_NOT_EMPTY(match)) {
          cons = match[1].toLowerCase()
        }

        const _t = TO_STRING(_PRIMITIVE_CONSTRUCTOR_TYPES.find(t => cons === t))

        if (IS_A_STRING_AND_NOT_EMPTY(_t)) {
          type = _t
        }
      }
    }

    return type
  }

  const type = _getType(mixedValue)

  let val = 'N'

  if ('function' === type) {
    val = ''
  } else if ('boolean' === type) {
    val = `b:${IS_ON(mixedValue) ? '1' : '0'}`
  } else if ('number' === type) {
    const n = TO_NUMBER(mixedValue)

    // a PHP integer has 64 bits: a larger one is a float, as are INF and NAN
    val = (Number.isInteger(n) && (Math.abs(n) < 2 ** 63)) ? `i:${n}` : `d:${`${n}`.replace('Infinity', 'INF').replace('NaN', 'NAN')}`
  } else if ('string' === type) {
    val = `s:${_utf8Size(mixedValue as string)}:"${TO_STRING(mixedValue)}"`
  } else if (('array' === type) || ('object' === type)) {
    val = 'a'

    let ktype = ''
    let vals = ''
    let count = 0

    const mixedObj = mixedValue as Record<string, unknown>

    for (const key of Object.keys(mixedObj)) {
      if (!IS_UNDEFINED(mixedObj[key])) {
        ktype = _getType(mixedObj[key])

        if ('function' !== ktype) {
          // like PHP, only a plain integer is an integer key: 007 stays a string
          const okey = (/^(?:0|[1-9]\d*)$/.test(key) && Number.isSafeInteger(TO_NUMBER(key))) ? TO_NUMBER(key) : key

          vals = `${vals}${TO_PHP_SERIALIZE(okey)}${TO_PHP_SERIALIZE(mixedObj[key])}`

          count += 1
        }
      }
    }

    val = `${val}:${TO_STRING(count)}:{${TO_STRING(vals)}}`
  }

  if ((type !== 'object') && (type !== 'array')) {
    val = `${val};`
  }

  return val
}

/**
 * Decodes a raw UTF-8 byte-string (as returned inside PHP serialized data) to a
 * JavaScript string with the correct Unicode characters.
 * @param strData - The raw UTF-8 encoded byte string to decode
 * @returns Decoded Unicode string
 * @example
 * ```typescript
 * TO_UTF8_DECODED('hello')   // returns 'hello'
 * TO_UTF8_DECODED('Ã©')      // returns 'é'
 * TO_UTF8_DECODED('')        // returns ''
 * ```
 */
export function TO_UTF8_DECODED (strData: unknown): string {
  return new TextDecoder().decode(Uint8Array.from(TO_STRING(strData), (c: string): number => c.charCodeAt(0)))
}

/**
 * Parses a PHP `serialize()` string back into the equivalent JavaScript value.
 * Supports null (`N`), boolean (`b`), integer (`i`), float (`d`), string (`s`),
 * and array/object (`a`) types.
 * Throws on malformed input or unsupported type tokens.
 * String lengths are read as UTF-8 byte counts, like PHP writes them.
 * The objects returned have no prototype, so that a `__proto__` key of the input is plain data.
 * The input must be a decoded JavaScript string (as returned by TO_PHP_SERIALIZE or a UTF-8 text column);
 * decode a raw UTF-8 byte-string with TO_UTF8_DECODED first.
 * @param _data - A PHP-serialized string
 * @returns The deserialized JavaScript value
 * @example
 * ```typescript
 * FROM_PHP_UNSERIALIZE('N;')                          // returns null
 * FROM_PHP_UNSERIALIZE('b:1;')                        // returns true
 * FROM_PHP_UNSERIALIZE('i:42;')                       // returns 42
 * FROM_PHP_UNSERIALIZE('s:5:"hello";')                // returns 'hello'
 * FROM_PHP_UNSERIALIZE('a:2:{i:0;i:1;i:1;s:3:"two";}') // returns { 0: 1, 1: 'two' }
 * FROM_PHP_UNSERIALIZE('d:3.14;')                      // returns 3.14
 * FROM_PHP_UNSERIALIZE('a:0:{}')                       // returns {}
 * FROM_PHP_UNSERIALIZE('x:1;')                         // throws PHP unserialize: unknown data type 'x'
 * FROM_PHP_UNSERIALIZE('i:4')                          // throws PHP unserialize: unexpected end of data
 * ```
 */
export function FROM_PHP_UNSERIALIZE (_data: string): unknown {
  // extra UTF-8 bytes beyond 1 per UTF-16 code unit; each surrogate half is 2 of the pair's 4 bytes
  function utf8Overhead (chr: string): number {
    const code = chr.charCodeAt(0)
    const bSurrogate = (code >= 0xD800) && (code <= 0xDFFF)
    return (code < 0x0080) ? 0 : (((code < 0x0800) || bSurrogate) ? 1 : 2)
  }

  function readUntil (_: { data: string, offset: number, stopchr: string }): [number, string] {
    const { data, offset, stopchr } = _

    const buf: string[] = []

    let chr = data.slice(offset, offset + 1)

    let i = 2

    while (chr !== stopchr) {
      if ((i + offset) > data.length) {
        throw new Error('PHP unserialize: unexpected end of data')
      }

      buf.push(chr)

      chr = data.slice(offset + (i - 1), offset + i)

      i += 1
    }

    return [buf.length, buf.join('')]
  }

  function readChrs (_: { data: string, offset: number, len: number }): [number, string] {
    const { data, offset, len } = _

    let l = len

    const buf: string[] = []

    for (let i = 0; i < l; i += 1) {
      const chr = data.slice(offset + (i - 1), offset + i)

      buf.push(chr)

      l -= utf8Overhead(chr)
    }

    return [buf.length, buf.join('')]
  }

  function _unserialize (_: { data: string, _offset: number }): [string, number, unknown] {
    const { data, _offset } = _

    const offset = !IS_ON(_offset) ? 0 : _offset

    const dtype = (data.slice(offset, offset + 1)).toLowerCase()

    let dataoffset = offset + 2

    let readData: [number, string]
    let chrs = 0
    let readdata: unknown

    let ccount: [number, string]
    let stringlength: string

    let keyandchrs: [number, string]
    let keys = ''

    if (('i' === dtype) || ('b' === dtype) || ('d' === dtype)) {
      readData = readUntil({ data, offset: dataoffset, stopchr: ';' })
      chrs = readData[0]
      readdata = readData[1]

      dataoffset += chrs + 1
    } else if ('n' === dtype) {
      readdata = null
    } else if ('s' === dtype) {
      ccount = readUntil({ data, offset: dataoffset, stopchr: ':' })
      chrs = ccount[0]
      stringlength = ccount[1]

      dataoffset += chrs + 2

      readData = readChrs({ data, offset: dataoffset + 1, len: parseInt(stringlength, 10) })
      chrs = readData[0]
      readdata = readData[1]

      dataoffset += chrs + 2

      if ((chrs !== parseInt(stringlength, 10)) && (chrs !== (readdata as string).length)) {
        throw new Error('PHP unserialize: string length mismatch')
      }
    } else if ('a' === dtype) {
      const readRecord: Record<string, unknown> = Object.create(null)

      keyandchrs = readUntil({ data, offset: dataoffset, stopchr: ':' })
      chrs = keyandchrs[0]
      keys = keyandchrs[1]

      dataoffset += chrs + 2

      for (let i = 0; i < parseInt(keys, 10); i += 1) {
        const kprops = _unserialize({ data, _offset: dataoffset })
        const kchrs = kprops[1]
        const key = kprops[2]

        dataoffset += kchrs

        const vprops = _unserialize({ data, _offset: dataoffset })
        const vchrs = vprops[1]
        const value = vprops[2]

        dataoffset += vchrs

        readRecord[TO_STRING(key)] = value
      }

      readdata = readRecord

      dataoffset += 1
    } else {
      throw new Error(`PHP unserialize: unknown data type '${dtype}'`)
    }

    const _convert = _DTYPE_CONVERTERS[dtype]

    return [dtype, dataoffset - offset, _convert !== undefined ? _convert(readdata as string) : readdata]
  }

  return _unserialize({ data: TO_STRING(_data), _offset: 0 })[2]
}
