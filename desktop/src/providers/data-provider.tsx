import { useEffect, type ReactNode } from "react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { listen } from "@tauri-apps/api/event"

const EXTERNAL_KEY = "external"
const DATA_CHANGED_EVENT = "data-changed"

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      networkMode: "always",
      retry: false,
      staleTime: Infinity,
    },
    mutations: { networkMode: "always" },
  },
})

export function DataProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    const subscription = listen(DATA_CHANGED_EVENT, () => {
      void queryClient.invalidateQueries({
        predicate: (query) => query.queryKey[0] !== EXTERNAL_KEY,
      })
    })
    return () => {
      void subscription.then((unsubscribe) => unsubscribe())
    }
  }, [])

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
}
