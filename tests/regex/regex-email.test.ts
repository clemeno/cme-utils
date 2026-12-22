import { describe, expect, it } from 'bun:test'
import { REGEX_EMAIL } from '../../ts/regex/regex-email.util.js'

describe(
  'REGEX_EMAIL',
  () => {
    const validEmailTestCases: Array<{ name: string, email: string, expected: boolean }> = [
      { name: 'test@example.com', email: 'test@example.com', expected: true },
      { name: 'user.name+tag@example.co.uk', email: 'user.name+tag@example.co.uk', expected: true },
      { name: 'test.email@subdomain.example.com', email: 'test.email@subdomain.example.com', expected: true },
      { name: '123@example.com', email: '123@example.com', expected: true },
    ]

    it.each(validEmailTestCases)(
      'should match valid email address: $name',
      ({ email, expected }) => {
        expect(REGEX_EMAIL.test(email)).toBe(expected)
      }
    )

    const invalidEmailTestCases: Array<{ name: string, email: string, expected: boolean }> = [
      { name: 'empty string', email: '', expected: false },
      { name: '@example.com', email: '@example.com', expected: false },
      { name: 'test@', email: 'test@', expected: false },
      { name: 'test', email: 'test', expected: false },
      { name: 'test@.com', email: 'test@.com', expected: false },
      { name: 'test..email@example.com', email: 'test..email@example.com', expected: false },
    ]

    it.each(invalidEmailTestCases)(
      'should not match invalid email address: $name',
      ({ email, expected }) => {
        expect(REGEX_EMAIL.test(email)).toBe(expected)
      }
    )

    const caseSensitiveTestCases: Array<{ name: string, email: string, expected: boolean }> = [
      { name: 'TEST@EXAMPLE.COM', email: 'TEST@EXAMPLE.COM', expected: false },
      { name: 'Test.Email@Example.Com', email: 'Test.Email@Example.Com', expected: false },
    ]

    it.each(caseSensitiveTestCases)(
      'should be case sensitive: $name',
      ({ email, expected }) => {
        expect(REGEX_EMAIL.test(email)).toBe(expected)
      }
    )

    const regexpTestCases: Array<{ name: string, check: (regex: RegExp) => void }> = [
      { name: 'be a RegExp', check: (regex: RegExp) => expect(regex).toBeInstanceOf(RegExp) },
      // the g flag makes test() remember its position: a second call on a valid email gave false
      { name: 'have no flag', check: (regex: RegExp) => expect(regex.flags).toBe('') },
      { name: 'give the same answer twice', check: (regex: RegExp) => expect([regex.test('a@b.co'), regex.test('a@b.co')]).toEqual([true, true]) },
    ]

    it.each(regexpTestCases)(
      'should $name',
      ({ check }) => {
        check(REGEX_EMAIL)
      }
    )
  }
)
