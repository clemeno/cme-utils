import type { bool } from '../bool.js'
import { IS_SET } from '../check/is-set.util.js'
import { IS_ON } from '../check/is-on.util.js'
import { TO_NUMBER } from '../convert/to-number.util.js'

// eslint-disable-next-line max-params
export type ANY_SORT_FUNCTION_TYPE = (a: any, b: any) => number

/* Gives the rank of a sort key and the value to compare within its rank: a number and a text never compare as equal */
function rankedKeyOf (key: any): { rank: number, value: any } {
  const n = TO_NUMBER(key)

  // null, undefined, NaN and invalid dates
  let res = { rank: 2, value: 0 as any }

  if (!Number.isNaN(n)) {
    // a bigint stays exact
    res = { rank: 0, value: (typeof key === 'bigint') ? key : n }
  } else if (IS_SET(key) && !Number.isNaN(key.valueOf())) {
    res = { rank: 1, value: key }
  }

  return res
}

/* Compares two sort keys in ascending order: numbers, then text, then empty values */
// eslint-disable-next-line max-params
function compareKeys (keyA: any, keyB: any): number {
  const a = rankedKeyOf(keyA)
  const b = rankedKeyOf(keyB)

  return (a.rank !== b.rank) ? (a.rank - b.rank) : ((b.value < a.value) ? 1 : ((a.value < b.value) ? -1 : 0))
}

/**
 * Creates a comparator function for sorting objects by a specified property.
 * Ascending, it puts the numbers first (numeric strings, bigints, booleans and dates compare as numbers), then the texts, then the empty values (`null`, `undefined`, `NaN`); descending is the exact reverse.
 * @param _ - Configuration object
 * @param _.on - Function to extract the sort key from each object
 * @param _.order - Sort order: 'desc' for descending, undefined for ascending
 * @param _.bPureNumeric - If true, assumes all values are numbers for performance
 * @returns A comparator function suitable for Array.sort()
 * @example
 * ```typescript
 * const users = [{ name: 'Alice', age: 25 }, { name: 'Bob', age: 30 }]
 * // Sort by age ascending
 * ;[...users].sort(SORT_OBJECTS({ on: u => u.age })) // returns [{ name: 'Alice', age: 25 }, { name: 'Bob', age: 30 }]
 * // Sort by name descending
 * ;[...users].sort(SORT_OBJECTS({ on: u => u.name, order: 'desc' })) // returns [{ name: 'Bob', age: 30 }, { name: 'Alice', age: 25 }]
 * // Pure numeric sorting (faster)
 * ;[...users].sort(SORT_OBJECTS({ on: u => u.age, order: 'desc', bPureNumeric: true })) // returns [{ name: 'Bob', age: 30 }, { name: 'Alice', age: 25 }]
 * // Numeric strings compare as numbers: '10' sorts after '9'
 * ;[{ v: '10' }, { v: '9' }].sort(SORT_OBJECTS({ on: x => x.v })) // returns [{ v: '9' }, { v: '10' }]
 * // Numbers, then texts, then empty values
 * ;['b', null, '10', 'a', 9].sort(SORT_OBJECTS({ on: x => x })) // returns [9, '10', 'a', 'b', null]
 * // Equal keys compare as 0
 * SORT_OBJECTS({ on: x => x.v })({ v: 1 }, { v: 1 }) // returns 0
 * ```
 */
export function SORT_OBJECTS (_: { on: (x: any) => any, order?: any, bPureNumeric?: bool }): ANY_SORT_FUNCTION_TYPE {
  // eslint-disable-next-line max-params
  const compare: ANY_SORT_FUNCTION_TYPE = IS_ON(_.bPureNumeric) ? (a, b) => TO_NUMBER(a) - TO_NUMBER(b) : compareKeys

  return (_.order === 'desc')
    // eslint-disable-next-line max-params
    ? (a, b) => compare(_.on(b), _.on(a))
    // eslint-disable-next-line max-params
    : (a, b) => compare(_.on(a), _.on(b))
}
