import { useState } from "react"
import { NodeViewWrapper, type NodeViewProps } from "@tiptap/react"

import { openLink } from "@/features/resources/services/open-link"
import { imageAddress } from "@/features/editor/utils/image-address"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { cn } from "@/lib/utils"

import { Button } from "@/components/ui/button"
import { IconPhoto } from "@tabler/icons-react"

export function ImageView({ node, extension, selected }: NodeViewProps) {
  const [isMissing, setMissing] = useState(false)
  const { mutate: open } = useDesktopMutation(openLink)
  const source = String(node.attrs.src ?? "")
  const name = String(node.attrs.alt || "Image")

  return (
    <NodeViewWrapper
      as="span"
      className="inline-block max-w-full"
      data-drag-handle
    >
      {isMissing ? (
        <Button variant="outline" onClick={() => open(source)}>
          <IconPhoto />
          <span className="max-w-80 truncate">{name}</span>
        </Button>
      ) : (
        <img
          src={imageAddress(String(extension.options.taskId), source)}
          alt={name}
          draggable={false}
          onError={() => setMissing(true)}
          className={cn(
            "max-h-120 max-w-full rounded-md border",
            selected && "ring-2 ring-ring"
          )}
        />
      )}
    </NodeViewWrapper>
  )
}
