import { TO_NUMBER } from '../convert/to-number.util.js'

/**
 * initialize a `Highcharts`/`Highstock` `Array<[number, number]>` data for an optimized (boost) time serie
 * * provide DateTime and DurationObjectUnits -> import { DateTime, type DurationObjectUnits } from 'luxon'
 * * each point is counted from `mFrom`: monthly points from January 31 stay on the last day of each month
 * @param _ - The parameter object
 * @param _.mFrom - The luxon DateTime of the first point
 * @param _.mTo - The luxon DateTime of the last possible point (inclusive)
 * @param _.step - The luxon duration between two points
 * @returns A promise of `[timestamp in ms, 0]` points, one per step from `mFrom` to `mTo` (empty when `mFrom` is after `mTo`); it rejects when the step does not move forward
 * @example
 * ```typescript
 * const mFrom = DateTime.fromISO('2022-01-01T00:00:00Z')
 * const mTo = DateTime.fromISO('2022-01-02T00:00:00Z')
 * await INIT_OPTI_TIME_NUMBER_SERIE_FUNCTION({ mFrom, mTo, step: { days: 1 } }) // returns [[1640995200000, 0], [1641081600000, 0]]
 * await INIT_OPTI_TIME_NUMBER_SERIE_FUNCTION({ mFrom, mTo, step: { days: 0 } }) // throws the step of a time serie must move forward
 * // mFrom after mTo gives no point
 * await INIT_OPTI_TIME_NUMBER_SERIE_FUNCTION({ mFrom: mTo, mTo: mFrom, step: { days: 1 } }) // returns []
 * ```
 */
export async function INIT_OPTI_TIME_NUMBER_SERIE_FUNCTION<DateTime = any, DurationObjectUnits = any> (_: {
  mFrom: DateTime
  mTo: DateTime
  step: DurationObjectUnits
}): Promise<Array<[number, number]>> {
  const { mFrom, mTo, step } = _

  // luxon also takes a Duration, or a number of milliseconds
  const unitEntryList: Array<[string, unknown]> = Object.entries((typeof step === 'number') ? { milliseconds: step } : ((step as any).toObject?.() ?? step))

  /* Gives the timestamp of a point: added one by one, monthly steps drift (January 31, February 29, March 29) */
  function timestampAt (index: number): number {
    return TO_NUMBER((mFrom as any).plus(Object.fromEntries(unitEntryList.map(([unit, count]) => [unit, TO_NUMBER(count) * index]))))
  }

  const pointList: Array<[number, number]> = []

  let timestamp = TO_NUMBER(mFrom)

  for (let index = 1; timestamp <= TO_NUMBER(mTo); index += 1) {
    pointList.push([timestamp, 0])

    const nextTimestamp = timestampAt(index)

    if (nextTimestamp <= timestamp) {
      throw new Error('the step of a time serie must move forward')
    }

    timestamp = nextTimestamp
  }

  return pointList
}
