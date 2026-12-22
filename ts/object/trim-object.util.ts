import { IS_SET } from '../check/is-set.util.js'

/* Trims an attribute or a row of an array: arrays and objects only, a Date, a Map or a primitive stays as is */
function trimValue (_: { value: any, depth: number }): any {
  const { value, depth } = _

  let res = value

  if (Array.isArray(value)) {
    res = value.map(row => trimValue({ value: row, depth }))
  } else if (Object.prototype.toString.call(value) === '[object Object]') {
    res = TRIM_OBJECT({ object: value, depth })
  }

  return res
}

/**
 * Creates a new instance of an object where `undefined` or `null` attributes are not kept, recursively.
 * The rows of an array keep their place, even `null` ones; dates, Maps, Sets and Buffers are kept as is.
 * @param _ - The object and the depth
 * @param _.object - The object to trim
 * @param _.depth - How many levels of nested objects and arrays are trimmed (defaults to unlimited)
 * @returns A trimmed copy of the object; `{}` when `object` is `null` or `undefined`
 * @example
 * ```typescript
 * TRIM_OBJECT({ object: { a: 1, b: null, c: undefined } }) // returns { a: 1 }
 * TRIM_OBJECT({ object: { a: { b: null, c: 2 }, d: [{ e: undefined, f: 1 }] } }) // returns { a: { c: 2 }, d: [{ f: 1 }] }
 * TRIM_OBJECT({ object: { a: ['x', null, 1], d: new Date(0) } }) // returns { a: ['x', null, 1], d: new Date(0) }
 * TRIM_OBJECT({ object: { a: { b: null } }, depth: 1 }) // returns { a: {} }
 * TRIM_OBJECT({ object: null }) // returns {}
 * ```
 */
export function TRIM_OBJECT (_: { object: any, depth?: number }): any {
  const res: any = {}

  const o: any = _.object
  const depth: number = _.depth ?? Number.MAX_SAFE_INTEGER

  if (IS_SET(o) && (depth > 0)) {
    for (const k in o) {
      if (IS_SET(o[k])) {
        res[k] = trimValue({ value: o[k], depth: depth - 1 })
      }
    }
  }

  return res
}
