import { TO_STRING } from '../convert/to-string.util.js'
import type { hashFnType } from '../hash-fn-type.js'

/**
 * Hashes a clear password through the provided hash function (e.g. `hash` of bcrypt).
 * The clear value is converted with `TO_STRING` first. An empty one (`null`, `undefined`, `''`) is refused: its hash would let anyone in without a password.
 * @param _ - The parameter object
 * @param _.clear - The clear password (converted to a string)
 * @param _.hashFn - The async function `(clear, iterationCount) => Promise<string>`
 * @param _.iterations - The iteration count given to `hashFn`, 12 by default
 * @returns A promise of the hash returned by the hash function; it rejects when the clear password is empty
 * @example
 * ```typescript
 * const hashFn = async (clear: string, iterationCount: number) => `${clear}#${iterationCount}`
 * await ENCRYPT_PASSWORD({ clear: 'secret', hashFn }) // returns 'secret#12'
 * await ENCRYPT_PASSWORD({ clear: 'secret', hashFn, iterations: 4 }) // returns 'secret#4'
 * await ENCRYPT_PASSWORD({ clear: null, hashFn }) // throws ENCRYPT_PASSWORD needs a clear password
 * ```
 */
export async function ENCRYPT_PASSWORD (_: {
  clear: any
  hashFn: hashFnType
  iterations?: number
}): Promise<string> {
  const clear = TO_STRING(_.clear)

  if (clear === '') {
    throw new Error('ENCRYPT_PASSWORD needs a clear password: it is empty or not set')
  }

  const res = await _.hashFn(clear, _.iterations ?? 12)
  return res
}
