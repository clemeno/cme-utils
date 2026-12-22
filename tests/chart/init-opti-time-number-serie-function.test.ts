import { describe, expect, it } from 'bun:test'
import { DateTime, Duration } from 'luxon'
import { INIT_OPTI_TIME_NUMBER_SERIE_FUNCTION } from '../../ts/chart/init-opti-time-number-serie-function.util.js'
import { mockDateTime } from '../mocks/luxon-mock.js'
import type { DurationObjectUnits } from '../mocks/luxon-mock.js'

describe(
  'INIT_OPTI_TIME_NUMBER_SERIE_FUNCTION',
  () => {
    it.each<{
      name: string
      input: { mFrom: ReturnType<typeof mockDateTime>, mTo: ReturnType<typeof mockDateTime>, step: DurationObjectUnits }
      expected: Array<[number, number]>
    }>([
      { name: 'should create an array of [timestamp, 0] pairs for a single step', input: { mFrom: mockDateTime(1000), mTo: mockDateTime(1000), step: { milliseconds: 1000 } }, expected: [[1000, 0]] },
      { name: 'should create multiple points for a range with steps', input: { mFrom: mockDateTime(1000), mTo: mockDateTime(3000), step: { milliseconds: 1000 } }, expected: [[1000, 0], [2000, 0], [3000, 0]] },
      { name: 'should handle empty range (mFrom > mTo)', input: { mFrom: mockDateTime(3000), mTo: mockDateTime(1000), step: { milliseconds: 1000 } }, expected: [] },
      { name: 'should handle large step sizes', input: { mFrom: mockDateTime(100000), mTo: mockDateTime(200000), step: { milliseconds: 200000 } }, expected: [[100000, 0]] },
      {
        name: 'should work with different timestamp values',
        input: {
          mFrom: mockDateTime(1640995200000), // 2022-01-01
          mTo: mockDateTime(1641081600000), // 2022-01-02
          step: { milliseconds: 86400000 }, // 1 day
        },
        expected: [[1640995200000, 0], [1641081600000, 0]],
      },
      { name: 'should handle exact boundary match', input: { mFrom: mockDateTime(2000), mTo: mockDateTime(2000), step: { milliseconds: 500 } }, expected: [[2000, 0]] },
      { name: 'should handle very small ranges', input: { mFrom: mockDateTime(1000), mTo: mockDateTime(1500), step: { milliseconds: 1000 } }, expected: [[1000, 0]] },
      { name: 'should stop before mTo when the step does not divide the range', input: { mFrom: mockDateTime(1000), mTo: mockDateTime(2500), step: { milliseconds: 1000 } }, expected: [[1000, 0], [2000, 0]] },
    ])(
      '$name',
      async ({ input, expected }) => {
        expect(await INIT_OPTI_TIME_NUMBER_SERIE_FUNCTION(input)).toEqual(expected)
      }
    )
  }
)

describe(
  'INIT_OPTI_TIME_NUMBER_SERIE_FUNCTION with luxon',
  () => {
    const zone = 'Europe/Paris'

    it.each<{ name: string, from: string, to: string, step: unknown, expected: string[] }>([
      { name: 'counts each month from the first point, without drifting', from: '2024-01-31', to: '2024-05-31', step: { months: 1 }, expected: ['2024-01-31T00:00', '2024-02-29T00:00', '2024-03-31T00:00', '2024-04-30T00:00', '2024-05-31T00:00'] },
      { name: 'keeps the local time over a DST change', from: '2024-03-30T12:00', to: '2024-04-01T12:00', step: { days: 1 }, expected: ['2024-03-30T12:00', '2024-03-31T12:00', '2024-04-01T12:00'] },
      { name: 'takes several units', from: '2024-01-01', to: '2024-01-04', step: { days: 1, hours: 12 }, expected: ['2024-01-01T00:00', '2024-01-02T12:00', '2024-01-04T00:00'] },
      { name: 'takes a luxon Duration', from: '2024-01-01', to: '2024-01-02', step: Duration.fromObject({ days: 1 }), expected: ['2024-01-01T00:00', '2024-01-02T00:00'] },
      { name: 'takes a number of milliseconds', from: '2024-01-01', to: '2024-01-02', step: 86400000, expected: ['2024-01-01T00:00', '2024-01-02T00:00'] },
      { name: 'gives one point when the step ends past the last possible date', from: '2024-01-01', to: '2024-01-02', step: { years: 900000 }, expected: ['2024-01-01T00:00'] },
    ])(
      '$name',
      async ({ from, to, step, expected }) => {
        const pointList = await INIT_OPTI_TIME_NUMBER_SERIE_FUNCTION({ mFrom: DateTime.fromISO(from, { zone }), mTo: DateTime.fromISO(to, { zone }), step })

        expect(pointList.map(([timestamp]) => DateTime.fromMillis(timestamp, { zone }).toFormat('yyyy-MM-dd\'T\'HH:mm'))).toEqual(expected)
      }
    )

    it.each<{ name: string, step: unknown }>([
      { name: 'a zero step', step: { days: 0 } },
      { name: 'an empty step', step: {} },
      { name: 'a negative step', step: { days: -1 } },
      { name: 'a step that stops moving forward after some points', step: { months: 1, days: -30 } },
    ])(
      'rejects $name, which would never end',
      async ({ step }) => {
        const mFrom = DateTime.fromISO('2024-01-01', { zone })

        await expect(INIT_OPTI_TIME_NUMBER_SERIE_FUNCTION({ mFrom, mTo: mFrom.plus({ years: 1 }), step })).rejects.toThrow('the step of a time serie must move forward')
      }
    )
  }
)
