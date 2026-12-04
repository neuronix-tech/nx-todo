import { useRef } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"

import { changeTask } from "@/features/tasks/services/change-task"
import { useUndoStore } from "@/features/tasks/store/undo-store"
import type { TextField } from "@/features/tasks/types/text-field"
import type { Task, TaskText } from "@/types/bindings/tasks"

import { errorToast } from "@/components/feedback/form-toast"

export function useChangeText(task: Task, field: TextField) {
  const queryClient = useQueryClient()
  const remember = useUndoStore((state) => state.remember)
  const isRemembered = useRef(false)
  const queryKey = ["task-text", task.id]

  return useMutation({
    mutationFn: (value: string) => changeTask(task.id, { field, value }),
    scope: { id: `${task.id}-${field}` },
    onMutate: async (value) => {
      await queryClient.cancelQueries({ queryKey })
      const previous = queryClient.getQueryData<TaskText>(queryKey)
      queryClient.setQueryData<TaskText>(
        queryKey,
        (text) => text && { ...text, [field]: value }
      )
      return previous?.[field]
    },
    onSuccess: (_data, _value, previous) => {
      if (isRemembered.current || previous === undefined) return
      isRemembered.current = true
      remember({
        title: task.title,
        revert: () => changeTask(task.id, { field, value: previous }),
      })
    },
    onError: (error) => errorToast(error.message),
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  })
}
