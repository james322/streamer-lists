import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ConvexQueryClient } from '@convex-dev/react-query'

const convexUrl = (import.meta as any).env.VITE_CONVEX_URL
if (!convexUrl) {
  throw new Error('VITE_CONVEX_URL is not set')
}

// Client-side singleton
let clientConvexQueryClient: ConvexQueryClient | null = null

export function getContext() {
  // On the server, create a new instance for each request
  // On the client, reuse the same instance
  const isServer = typeof window === 'undefined'

  let convexQueryClient: ConvexQueryClient

  if (isServer) {
    // Server: fresh instance per request
    convexQueryClient = new ConvexQueryClient(convexUrl, {
      expectAuth: true,
    })
  } else {
    // Client: use singleton
    if (!clientConvexQueryClient) {
      clientConvexQueryClient = new ConvexQueryClient(convexUrl, {
        expectAuth: true,
      })
    }
    convexQueryClient = clientConvexQueryClient
  }

  const queryClient: QueryClient = new QueryClient({
    defaultOptions: {
      queries: {
        queryKeyHashFn: convexQueryClient.hashFn(),
        queryFn: convexQueryClient.queryFn(),
      },
    },
  })

  convexQueryClient.connect(queryClient)

  return {
    queryClient,
    convexQueryClient,
  }
}

export function Provider({
  children,
  queryClient,
}: {
  children: React.ReactNode
  queryClient: QueryClient
}) {
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
}
