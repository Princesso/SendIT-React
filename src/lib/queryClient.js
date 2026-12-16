import { QueryClient } from '@tanstack/react-query';

/** Shared data-fetching defaults: short cache, retry only transient (network/5xx) failures. */
export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: true,
        retry: (failureCount, error) =>
          (error?.status === 0 || error?.status >= 500) && failureCount < 2,
      },
      mutations: { retry: false },
    },
  });
}
