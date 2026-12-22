import { IS_SET } from '../check/is-set.util.js'

/**
 * Removes `null`/`undefined` properties recursively and turns `Date` values into ISO strings; Maps, Sets and Buffers are kept as is.
 * `depth` is the number of levels to trim (an array counts as a level); below it values are returned as-is.
 * @param _ - The value and the depth
 * @param _.object - The value to trim
 * @param _.depth - The number of levels to trim, optional: all levels when missing
 * @returns The trimmed copy; `undefined` for a null or undefined input, or an object left with no property
 * @example
 * ```typescript
 * TRIM_DATA({ object: { a: 1, b: null, c: undefined, d: { e: null, f: 2 } } }) // returns { a: 1, d: { f: 2 } }
 * TRIM_DATA({ object: { d: new Date(0) } }) // returns { d: '1970-01-01T00:00:00.000Z' }
 * TRIM_DATA({ object: [new Date(0)] }) // returns ['1970-01-01T00:00:00.000Z']
 * TRIM_DATA({ object: { a: { b: null } }, depth: 1 }) // returns { a: { b: null } }
 * TRIM_DATA({ object: [{ a: 1, b: null }, null] }) // returns [{ a: 1 }, undefined]
 * TRIM_DATA({ object: { a: null } }) // returns undefined
 * TRIM_DATA({ object: null }) // returns undefined
 * ```
 */
export function TRIM_DATA (_: { object: any, depth?: number }): any {
  const o: any = _.object
  const depth = _.depth ?? Number.MAX_SAFE_INTEGER

  let res: any

  if (o instanceof Date) {
    res = o.toISOString()
  } else if (Array.isArray(o) && (0 < depth)) {
    res = o.map((row: any) => TRIM_DATA({ object: row, depth: depth - 1 }))
  } else if ((Object.prototype.toString.call(o) === '[object Object]') && (0 < depth)) {
    for (const k in o) {
      if (IS_SET(o[k])) {
        res ??= {}

        // an array property is no level of its own: its rows are one level down, as a nested object is
        res[k] = Array.isArray(o[k])
          ? o[k].map((row: any) => TRIM_DATA({ object: row, depth: depth - 1 }))
          : TRIM_DATA({ object: o[k], depth: depth - 1 })
      }
    }
  } else if (IS_SET(o)) {
    res = o
  }

  return res
}
