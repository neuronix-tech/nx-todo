import { APP_PAGES } from "@/config/navigation/app-pages"
import { useCommandPaletteStore } from "@/features/navigation/store/command-palette-store"
import { useShortcutLabel } from "@/features/shortcuts/hooks/use-shortcut-label"

import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import { PageLink } from "@/features/navigation/components/top-bar/page-link"
import { IconSearch } from "@tabler/icons-react"

export function TopBar() {
  const setPaletteOpen = useCommandPaletteStore((state) => state.setOpen)
  const searchKeys = useShortcutLabel("search")

  return (
    <nav
      data-tauri-drag-region
      aria-label="Pages"
      className="flex h-10 shrink-0 items-center gap-0.5 border-b bg-sidebar pr-2 pl-20"
    >
      <img
        src="/logo.png"
        alt=""
        className="pointer-events-none mr-1.5 size-5"
      />
      {APP_PAGES.map((page) => (
        <PageLink key={page.path} page={page} />
      ))}
      <Button
        variant="outline"
        size="sm"
        className="ml-auto text-muted-foreground"
        onClick={() => setPaletteOpen(true)}
      >
        <IconSearch />
        Search
        <Kbd>{searchKeys}</Kbd>
      </Button>
    </nav>
  )
}
