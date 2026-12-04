import {
  closestCorners,
  pointerWithin,
  type CollisionDetection,
} from "@dnd-kit/core"

export const detectDropTarget: CollisionDetection = (args) => {
  const underPointer = pointerWithin(args)
  if (underPointer.length === 0) return closestCorners(args)
  const cards = underPointer.filter(
    ({ id }) =>
      args.droppableContainers.find((container) => container.id === id)?.data
        .current?.sortable !== undefined
  )
  return cards.length > 0 ? cards : underPointer
}
