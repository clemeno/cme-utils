import type { numeric } from '../numeric.js'
import { NORMALIZE_LIMIT } from './normalize-limit.util.js'
import { NORMALIZE_N_1 } from './normalize-n-1.util.js'
import { NORMALIZE_OFFSET } from './normalize-offset.util.js'
import { NORMALIZE_PAGE } from './normalize-page.util.js'
import { NORMALIZE_PAGES } from './normalize-pages.util.js'
import { NORMALIZE_PER_PAGE } from './normalize-per-page.util.js'

/**
 * Normalizes pagination inputs into the page, per-page, page count, SQL offset and SQL limit, all as strings
 * @param _ - The pagination inputs
 * @param _.page - The requested page number
 * @param _.perPage - The requested number of rows per page
 * @param _.filteredCount - The number of rows after filtering
 * @param _.maxPerPage - The highest number of rows per page allowed, optional: without it, a caller may ask for every row at once
 * @returns The normalized `normalizedPage`, `normalizedPerPage`, `normalizedPages`, `normalizedOffset` and `normalizedLimit`
 * @example
 * ```typescript
 * NORMALIZE_PAGINATION({ page: '3', perPage: '10', filteredCount: '25' }) // returns { normalizedPage: '3', normalizedPerPage: '10', normalizedPages: '3', normalizedOffset: '20', normalizedLimit: '10' }
 * NORMALIZE_PAGINATION({ page: '99', perPage: '10', filteredCount: '20' }) // returns { normalizedPage: '2', normalizedPerPage: '10', normalizedPages: '2', normalizedOffset: '10', normalizedLimit: '10' }
 * NORMALIZE_PAGINATION({ page: '1', perPage: '999999', filteredCount: '250', maxPerPage: 100 }) // returns { normalizedPage: '1', normalizedPerPage: '100', normalizedPages: '3', normalizedOffset: '0', normalizedLimit: '100' }
 * NORMALIZE_PAGINATION({ page: 'abc', perPage: 'x', filteredCount: '25' }) // returns { normalizedPage: '1', normalizedPerPage: '1', normalizedPages: '25', normalizedOffset: '0', normalizedLimit: '1' }
 * ```
 */
export function NORMALIZE_PAGINATION (_: {
  page: numeric
  perPage: numeric
  filteredCount: numeric
  maxPerPage?: numeric
}): {
  normalizedPage: string
  normalizedPerPage: string
  normalizedPages: string
  normalizedOffset: string
  normalizedLimit: string
} {
  const { page, perPage, filteredCount } = _
  const requestedPerPage = NORMALIZE_PER_PAGE(perPage)
  const normalizedPerPage = NORMALIZE_N_1({ n: requestedPerPage, max: _.maxPerPage ?? requestedPerPage })
  const normalizedPages = NORMALIZE_PAGES({ normalizedPerPage, filteredCount })
  const normalizedPage = NORMALIZE_PAGE({ page, normalizedPages })
  const normalizedOffset = NORMALIZE_OFFSET({ normalizedPage, normalizedPerPage })
  const normalizedLimit = NORMALIZE_LIMIT(normalizedPerPage)

  return { normalizedPage, normalizedPerPage, normalizedPages, normalizedOffset, normalizedLimit }
}
