import { useRef } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"

import { changeTasks } from "@/features/tasks/services/change-tasks"
import { useUndoStore } from "@/features/tasks/store/undo-store"
import { changeEntry } from "@/features/tasks/utils/change-entry"
import type { TextField } from "@/features/tasks/types/text-field"
import type { Task, TaskText } from "@/types/bindings/tasks"

import { errorToast } from "@/components/feedback/form-toast"

export function useChangeText(task: Task, field: TextField) {
  const queryClient = useQueryClient()
  const remember = useUndoStore((state) => state.remember)
  const session = useRef(0)
  const rememberedSession = useRef(-1)
  const queryKey = ["task-text", task.id]

  const mutation = useMutation({
    mutationFn: (value: string) => changeTasks([task.id], { field, value }),
    scope: { id: `${task.id}-${field}` },
    onMutate: async (value) => {
      await queryClient.cancelQueries({ queryKey })
      queryClient.setQueryData<TaskText>(
        queryKey,
        (text) => text && { ...text, [field]: value }
      )
      return { session: session.current }
    },
    onSuccess: (record, _value, { session: edited }) => {
      const isRemembered = rememberedSession.current === edited
      if (isRemembered || record.previous.length === 0) return
      rememberedSession.current = edited
      remember(changeEntry(queryClient, task.title, record))
    },
    onError: (error) => errorToast(error.message),
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  })

  function startSession() {
    session.current += 1
  }

  return { ...mutation, startSession }
}
