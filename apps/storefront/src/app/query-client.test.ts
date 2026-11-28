import { describe, expect, it } from 'vitest'
import { ApiClientError } from '@workspace/api/adapters/http/fetch-client'
import { queryClient, shouldRetryStorefrontQuery } from './query-client'

describe('storefront queryClient', () => {
  it('disables retries for 429 rate-limit and non-408 4xx errors', () => {
    expect(
      shouldRetryStorefrontQuery(
        0,
        new ApiClientError(429, 'RATE_LIMIT_EXCEEDED', 'Too many requests', undefined, 60),
      ),
    ).toBe(false)
    expect(shouldRetryStorefrontQuery(0, new ApiClientError(404, 'NOT_FOUND', 'Not found'))).toBe(false)
    expect(shouldRetryStorefrontQuery(0, new ApiClientError(408, 'REQUEST_TIMEOUT', 'Timeout'))).toBe(true)
    expect(shouldRetryStorefrontQuery(0, new ApiClientError(500, 'INTERNAL_ERROR', 'Server error'))).toBe(true)
    expect(shouldRetryStorefrontQuery(1, new ApiClientError(500, 'INTERNAL_ERROR', 'Server error'))).toBe(false)
    expect(shouldRetryStorefrontQuery(0, new Error('Network error'))).toBe(true)
    expect(shouldRetryStorefrontQuery(1, new Error('Network error'))).toBe(false)
  })

  it('configures shouldRetryStorefrontQuery as the default query retry predicate', () => {
    expect(queryClient.getDefaultOptions().queries?.retry).toBe(shouldRetryStorefrontQuery)
  })
})

