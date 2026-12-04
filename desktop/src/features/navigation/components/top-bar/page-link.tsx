import { Link, useLocation } from "react-router"

import type { APP_PAGES } from "@/config/navigation/app-pages"
import { pagePath } from "@/features/navigation/utils/page-paths"
import { useShortcutLabel } from "@/features/shortcuts/hooks/use-shortcut-label"
import { cn } from "@/lib/utils"

import { Hint } from "@/components/feedback/hint"
import { buttonVariants } from "@/components/ui/button"

export function PageLink({ page }: { page: (typeof APP_PAGES)[number] }) {
  const path = pagePath(useLocation().pathname)
  const shortcut = useShortcutLabel(page.shortcut)
  const isActive = page.path === "/" ? path === "/" : path.startsWith(page.path)

  return (
    <Hint label={`Go to ${page.title.toLowerCase()}`} shortcut={shortcut}>
      <Link
        to={page.path}
        aria-current={isActive ? "page" : undefined}
        className={cn(
          buttonVariants({ variant: "ghost", size: "sm" }),
          "transition-none",
          isActive ? "bg-accent dark:bg-accent" : "text-muted-foreground"
        )}
      >
        <page.icon />
        {page.title}
      </Link>
    </Hint>
  )
}
