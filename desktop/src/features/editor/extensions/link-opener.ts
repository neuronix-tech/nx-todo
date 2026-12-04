import { Extension } from "@tiptap/core"
import { Plugin } from "@tiptap/pm/state"

import { openLink } from "@/features/resources/services/open-link"

import { errorToast } from "@/components/feedback/form-toast"

export const LinkOpener = Extension.create({
  name: "linkOpener",
  addProseMirrorPlugins() {
    return [
      new Plugin({
        props: {
          handleClick: (_view, _position, event) => {
            const link =
              event.target instanceof Element && event.target.closest("a")
            const address = link && link.getAttribute("href")
            if (!address) return false
            openLink(address).catch((error: Error) => errorToast(error.message))
            return true
          },
        },
      }),
    ]
  },
})
