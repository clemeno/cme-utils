import { IS_SET } from '../check/is-set.util.js'
import { TO_STRING } from './to-string.util.js'
import { NORMALIZE_BASE_64 } from './normalize-base-64.util.js'

/**
 * Converts a base 64 string into a hexadecimal string, with Buffer when given and atob otherwise.
 * Both read the same inputs: standard or URL alphabet, padded or not. An invalid base 64 string gives an empty string.
 * @param _ - The base 64 input and the optional Buffer class
 * @param _.Buffer - The Node `Buffer` class, optional: `atob` is the fallback
 * @param _.base64 - The base 64 string
 * @returns The hexadecimal string, lowercase, two digits per byte
 * @example
 * ```typescript
 * BASE64_TO_HEX({ Buffer, base64: 'SGk=' }) // returns '4869'
 * BASE64_TO_HEX({ base64: 'SGk=' }) // returns '4869'
 * BASE64_TO_HEX({ base64: '-_8' }) // returns 'fbff'
 * BASE64_TO_HEX({ base64: '' }) // returns ''
 * BASE64_TO_HEX({ base64: '!!' }) // returns ''
 * ```
 */
export function BASE64_TO_HEX<TypeofBuffer = any> (_: {
  Buffer?: TypeofBuffer
  base64: any
}): string {
  const base64 = NORMALIZE_BASE_64(TO_STRING(_.base64))

  // * provide Buffer
  return IS_SET(_.Buffer)
    ? (_.Buffer as any).from(base64, 'base64').toString('hex')
    : Array.from(atob(base64), c => c.charCodeAt(0).toString(16).padStart(2, '0')).join('')
}
