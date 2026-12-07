import { useEffect, useRef, useState, type FormEvent } from "react"
import { useLocation } from "react-router"
import { useQueryClient } from "@tanstack/react-query"

import { API_KEY_ANCHOR } from "@/features/integrations/constants/api-key-anchor"
import {
  LINEAR_KEY,
  useLinearKey,
} from "@/features/integrations/queries/use-linear-key"
import { removeLinearKey } from "@/features/integrations/services/remove-linear-key"
import { saveLinearKey } from "@/features/integrations/services/save-linear-key"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"

import { SettingRow } from "@/components/data-display/setting-rows"
import { successToast } from "@/components/feedback/form-toast"
import { PageSection } from "@/components/layout/page-section"
import { SettingsCard } from "@/components/layout/settings-card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const WHERE_TO_CREATE =
  "Create a key in Linear under Settings → Account → Security & Access, with write access, and paste it here."

export function LinearKeyCard() {
  const queryClient = useQueryClient()
  const { hash } = useLocation()
  const sectionRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const { data: hasKey = false } = useLinearKey()
  const [key, setKey] = useState("")
  const { mutate: save, isPending: isSaving } = useDesktopMutation(
    saveLinearKey,
    {
      onSuccess: (name) => {
        setKey("")
        successToast("Linear API key saved.", `Linear knows it as ${name}.`)
        void queryClient.invalidateQueries({ queryKey: LINEAR_KEY })
      },
    }
  )
  const { mutate: remove, isPending: isRemoving } = useDesktopMutation(
    removeLinearKey,
    {
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: LINEAR_KEY })
      },
    }
  )

  useEffect(() => {
    if (hash !== `#${API_KEY_ANCHOR}`) return
    sectionRef.current?.scrollIntoView({ block: "center" })
    inputRef.current?.focus()
  }, [hash])

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (key.trim()) save(key)
  }

  return (
    <div ref={sectionRef} id={API_KEY_ANCHOR}>
      <PageSection
        title="Deleting issues"
        description="nx-todo can delete Linear issues only with a Linear API key. The key stays in your Mac's Keychain."
      >
        <SettingsCard>
          {hasKey ? (
            <SettingRow
              label="Linear API key"
              hint="Saved in your Mac's Keychain. You can delete issues from nx-todo."
              control={
                <Button
                  variant="outline"
                  size="sm"
                  isLoading={isRemoving}
                  onClick={() => remove()}
                >
                  Remove key
                </Button>
              }
            />
          ) : (
            <SettingRow
              label="Linear API key"
              hint={WHERE_TO_CREATE}
              control={null}
            >
              <form className="flex gap-2" onSubmit={handleSubmit}>
                <Input
                  ref={inputRef}
                  type="password"
                  aria-label="Linear API key"
                  placeholder="lin_api_..."
                  autoComplete="off"
                  value={key}
                  onChange={(event) => setKey(event.target.value)}
                />
                <Button
                  type="submit"
                  size="sm"
                  isLoading={isSaving}
                  disabled={!key.trim()}
                >
                  Save key
                </Button>
              </form>
            </SettingRow>
          )}
        </SettingsCard>
      </PageSection>
    </div>
  )
}
