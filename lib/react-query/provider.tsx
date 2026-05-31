'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { ReactNode, useState } from 'react';

export function QueryProvider({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            // Time in milliseconds that data remains fresh
            staleTime: 5 * 60 * 1000, // 5 minutes
            // Time in milliseconds that inactive data remains in cache
            gcTime: 10 * 60 * 1000, // 10 minutes
            // Number of times to retry failed requests
            retry: 1,
            // Whether to refetch on window focus
            refetchOnWindowFocus: false,
            // Whether to refetch on reconnect
            refetchOnReconnect: true,
          },
          mutations: {
            // Number of times to retry failed mutations
            retry: 1,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <ReactQueryDevtools initialIsOpen={false} position="bottom" />
    </QueryClientProvider>
  );
}
