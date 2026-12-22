import { describe, expect, it } from 'bun:test'
import { IS_A_PUBLIC_URL } from '../../ts/check/is-a-public-url.util.js'

describe(
  'IS_A_PUBLIC_URL',
  () => {
    const testCases: Array<{ name: string, input: string | undefined, expected: boolean }> = [
      { name: 'should return true for empty string', input: '', expected: true },
      { name: 'should return true for "/"', input: '/', expected: true },
      { name: 'should return true for "/public_"', input: '/public_', expected: true },
      { name: 'should return true for "/public/"', input: '/public/', expected: true },
      { name: 'should return true for "/public_/path"', input: '/public_/path', expected: true },
      { name: 'should return true for "/public/path"', input: '/public/path', expected: true },
      { name: 'should return true for "/public_path"', input: '/public_path', expected: true },
      { name: 'should return false for "/private"', input: '/private', expected: false },
      { name: 'should return false for "/admin"', input: '/admin', expected: false },
      { name: 'should return false for "/api"', input: '/api', expected: false },
      { name: 'should return false for "/user"', input: '/user', expected: false },
      { name: 'should return false for "http://example.com"', input: 'http://example.com', expected: false },
      { name: 'should return false for "https://example.com"', input: 'https://example.com', expected: false },
      { name: 'should handle undefined', input: undefined, expected: true },
      { name: 'should handle URLs with query parameters', input: '/public/path?query=value', expected: true },
      { name: 'should handle URLs with fragments', input: '/public/path#fragment', expected: true },
      { name: 'should return false for a path leaving /public/ with ..', input: '/public/../users/1', expected: false },
      { name: 'should return false for a path leaving /public/ with encoded dots', input: '/public/%2e%2e/users/1', expected: false },
      { name: 'should return false for a path leaving /public/ with an encoded slash', input: '/public/..%2Fusers/1', expected: false },
      { name: 'should return false for a path leaving /public/ with a backslash', input: '/public/..\\users/1', expected: false },
      { name: 'should return false for a private path entering /public/ with ..', input: '/users/../public/1', expected: false },
      { name: 'should return false for a private path back to the root with ..', input: '/users/..', expected: false },
      { name: 'should return false for a query without a path', input: '?a=1', expected: false },
      { name: 'should return true for a path that stays in /public/', input: '/public/a/../logo.png', expected: true },
      { name: 'should return false for the public path of another host', input: '//example.com/public/a', expected: false },
      { name: 'should return false for a path without its first slash', input: 'public/a', expected: false },
      { name: 'should return true for the root with a query', input: '/?a=1', expected: true },
      { name: 'should return false for private with query', input: '/private/path?query=value', expected: false },
    ]

    it.each(testCases)('$name', ({ input, expected }) => {
      expect(IS_A_PUBLIC_URL(input)).toBe(expected)
    })
  }
)
