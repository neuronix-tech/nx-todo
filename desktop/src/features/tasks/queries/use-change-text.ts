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
  const session = useRef(0)
  const rememberedSession = useRef(-1)
  const queryKey = ["task-text", task.id]

  const mutation = useMutation({
    mutationFn: (value: string) => changeTask(task.id, { field, value }),
    scope: { id: `${task.id}-${field}` },
    onMutate: async (value) => {
      await queryClient.cancelQueries({ queryKey })
      const previous = queryClient.getQueryData<TaskText>(queryKey)
      queryClient.setQueryData<TaskText>(
        queryKey,
        (text) => text && { ...text, [field]: value }
      )
      return { previous: previous?.[field], session: session.current }
    },
    onSuccess: (_data, _value, { previous, session: edited }) => {
      const isRemembered = rememberedSession.current === edited
      if (isRemembered || previous === undefined) return
      rememberedSession.current = edited
      remember({
        title: task.title,
        revert: () => changeTask(task.id, { field, value: previous }),
      })
    },
    onError: (error) => errorToast(error.message),
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  })

  function startSession() {
    session.current += 1
  }

  return { ...mutation, startSession }
}
