import { useEffect, type ReactNode } from "react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { listen } from "@tauri-apps/api/event"

import { WRITE_TASKS_KEY } from "@/features/tasks/queries/use-write-tasks"

const EXTERNAL_KEY = "external"
const DATA_CHANGED_EVENT = "data-changed"

const TASKS_KEY = "tasks"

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
      const isWriting =
        queryClient.isMutating({ mutationKey: WRITE_TASKS_KEY }) > 0
      void queryClient.invalidateQueries({
        predicate: ({ queryKey: [key] }) =>
          key !== EXTERNAL_KEY && !(isWriting && key === TASKS_KEY),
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
