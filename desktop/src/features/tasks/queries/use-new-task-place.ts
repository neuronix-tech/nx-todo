import { keepPreviousData, useQuery } from "@tanstack/react-query"

import {
  findNewTaskPlace,
  type NewTaskOrder,
} from "@/features/tasks/services/find-new-task-place"

export function useNewTaskPlace(order: NewTaskOrder) {
  return useQuery({
    queryKey: ["new-task-place", order],
    queryFn: async () => ({
      ...(await findNewTaskPlace(order)),
      statusId: order.statusId,
    }),
    enabled: order.statusId !== "",
    placeholderData: keepPreviousData,
  })
}
