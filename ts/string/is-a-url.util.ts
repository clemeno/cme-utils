/**
 * Checks whether a string is a url string, starting with http://, https:// or //. It is then safe to instantiate a new URL(`s`, 'https://x'), whose base completes a `//host` url.
 * @param s - The string to check
 * @returns true if `s` looks like a url, false otherwise
 * @example
 * ```typescript
 * IS_A_URL('https://example.com/a.png') // returns true
 * IS_A_URL('//example.com') // returns true
 * IS_A_URL('./uploads/a.png') // returns false
 * IS_A_URL('https://') // returns false
 * IS_A_URL('') // returns false
 * ```
 */
export function IS_A_URL (s: string): boolean {
  let bUrl = /^(https?:)?\/\//.test(s)

  if (bUrl) {
    // a url without a host, such as https://, makes URL throw (URL.canParse is missing before Node 19)
    try { bUrl = new URL(s, 'https://x').host !== '' } catch { bUrl = false }
  }

  return bUrl
}
