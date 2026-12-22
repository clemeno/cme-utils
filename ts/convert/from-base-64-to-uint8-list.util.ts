import { IS_SET } from '../check/is-set.util.js'
import { NORMALIZE_BASE_64 } from './normalize-base-64.util.js'

/**
 * Decodes a base 64 string into a list of byte values, with Buffer when given and atob otherwise.
 * Both read the same inputs: standard or URL alphabet, padded or not. An invalid base 64 string gives an empty list.
 * @param _ - The base 64 input and the optional Buffer class
 * @param _.Buffer - The Node `Buffer` class, optional: `atob` is the fallback
 * @param _.base64 - The base 64 string
 * @returns The bytes as an array of numbers 0..255
 * @example
 * ```typescript
 * FROM_BASE_64_TO_UINT8_LIST({ Buffer, base64: 'SGk=' }) // returns [72, 105]
 * FROM_BASE_64_TO_UINT8_LIST({ base64: 'SGk=' }) // returns [72, 105]
 * FROM_BASE_64_TO_UINT8_LIST({ base64: '-_8' }) // returns [251, 255]
 * FROM_BASE_64_TO_UINT8_LIST({ base64: '' }) // returns []
 * FROM_BASE_64_TO_UINT8_LIST({ base64: '!!' }) // returns []
 * ```
 */
export function FROM_BASE_64_TO_UINT8_LIST<TypeofBuffer = any> (_: {
  Buffer?: TypeofBuffer
  base64: string
}): number[] {
  const base64 = NORMALIZE_BASE_64(_.base64)

  // * provide Buffer
  return IS_SET(_.Buffer)
    ? Array.from((_.Buffer as any).from(base64, 'base64') as Uint8Array)
    : Array.from(atob(base64), c => c.charCodeAt(0))
}
