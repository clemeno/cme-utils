/**
 * CHECK (is a URL `string` for public API routes).
 * It must be public both as sent and once resolved: a server or a proxy may read `/public/../users/1` as `/users/1`, and a router may serve `/users/../public/1` from `/users`.
 * @param rawUrl - The URL path to check
 * @returns `true` when the path is empty, `/`, or starts with `/public_` or `/public/`; `false` otherwise
 * @example
 * ```typescript
 * IS_A_PUBLIC_URL('/') // returns true
 * IS_A_PUBLIC_URL('/public/logo.png') // returns true
 * IS_A_PUBLIC_URL('/users/1') // returns false
 * IS_A_PUBLIC_URL('/public/../users/1') // returns false
 * IS_A_PUBLIC_URL('/users/../public/1') // returns false
 * IS_A_PUBLIC_URL(undefined) // returns true
 * ```
 */
export function IS_A_PUBLIC_URL (rawUrl?: string): boolean {
  const url = `${rawUrl ?? ''}`

  // URL resolves . and .., even written %2e; an encoded slash is decoded first, so ..%2f counts too
  const resolvedPath = ((url === '') || url.startsWith('/')) ? new URL(`http://x${url.replace(/%2f|%5c/gi, '/')}`).pathname : url

  // here we hardcode that root ( / ) and ( /public followed by _ or / ) paths are public
  return [url.replace(/[?#].*$/s, ''), resolvedPath].every(path => ['', '/', '/public_', '/public/'].includes(path.slice(0, 8)))
}
