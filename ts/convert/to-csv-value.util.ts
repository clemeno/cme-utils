import { IS_A_NUMBER } from '../check/is-a-number.util.js'
import { IS_NUMERIC } from '../number/is-numeric.util.js'
import { IS_SET } from '../check/is-set.util.js'

/**
 * Converts any value to a CSV-safe string representation.
 * Numbers are written as is, any other value is quoted, with its double quotes doubled (RFC 4180).
 * A text a spreadsheet would run as a formula (it starts with `=`, `+`, `-`, `@`, a tab or a carriage return, and is not a number) is prefixed with `'`.
 * @param v - Value to convert for CSV output
 * @returns CSV-safe string representation
 * @example
 * ```typescript
 * TO_CSV_VALUE(42) // returns '42'
 * // strings and objects are quoted
 * TO_CSV_VALUE('Hello, World') // returns '"Hello, World"'
 * TO_CSV_VALUE('say "hi"') // returns '"say ""hi"""'
 * TO_CSV_VALUE('=1+1') // returns '"\'=1+1"'
 * TO_CSV_VALUE({ toString: () => 'custom' }) // returns '"custom"'
 * TO_CSV_VALUE(null) // returns ''
 * ```
 */
export function TO_CSV_VALUE (v: any): string {
  let res: string = ''

  if (IS_A_NUMBER(v)) {
    res = v.toString()
  } else if (IS_SET(v)) {
    const text: string = v.toString()
    const bFormula = /^[=+\-@\t\r]/.test(text) && !IS_NUMERIC(text)

    res = `"${bFormula ? '\'' : ''}${text.replace(/"/g, '""')}"`
  }

  return res
}
