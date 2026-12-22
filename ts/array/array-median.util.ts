import { IS_ON } from '../check/is-on.util.js'
import { TO_NUMBER } from '../convert/to-number.util.js'
import { IS_NUMERIC } from '../number/is-numeric.util.js'
import type { numeric } from '../numeric.js'

/**
 * Calculates the median of the numeric values of an array, ignoring the non-numeric ones.
 * Sorts a copy of the array and finds the middle value(s).
 * @param arr - Array of numeric values
 * @returns The median value, or NaN if the array is empty or holds no numeric value
 * @example
 * ```typescript
 * // odd length: the middle value
 * ARRAY_MEDIAN([1, 3, 5, 7, 9]) // returns 5
 * // even length: the average of the 2 middle values, (3 + 5) / 2
 * ARRAY_MEDIAN([1, 3, 5, 7]) // returns 4
 * ARRAY_MEDIAN([5, 'a', 1, 2, 9]) // returns 3.5
 * ARRAY_MEDIAN([]) // returns NaN
 * ```
 */
export function ARRAY_MEDIAN (arr: numeric[]): number {
  let res = NaN

  const nList = arr.filter(v => IS_NUMERIC(v)).map(v => TO_NUMBER(v))

  const count = nList.length

  if (0 < count) {
    // eslint-disable-next-line max-params
    const sortedNList = nList.sort((a, b) => a - b)

    const indexM = Math.floor(count / 2)

    // Odd length: middle element; Even length: average of two middle elements
    res = IS_ON(count % 2) ? sortedNList[indexM] : ((sortedNList[indexM - 1] + sortedNList[indexM]) / 2)
  }

  return res
}
