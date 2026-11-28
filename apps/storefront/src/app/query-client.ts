import { QueryClient } from '@tanstack/react-query'
import { ApiClientError } from '@workspace/api/adapters/http/fetch-client'

/** Avoid retrying 429 rate limits or non-timeout 4xx client errors in storefront queries. */
export function shouldRetryStorefrontQuery(failureCount: number, error: unknown): boolean {
  if (error instanceof ApiClientError) {
    if (error.status === 429 || (error.status >= 400 && error.status < 500 && error.status !== 408)) {
      return false
    }
  }
  return failureCount < 1
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      refetchOnWindowFocus: false,
      retry: shouldRetryStorefrontQuery,
    },
  },
})
