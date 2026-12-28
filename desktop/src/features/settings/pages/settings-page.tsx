import { useListSearch } from "@/hooks/data/use-list-search"

import { Page } from "@/components/layout/page"
import { PageContent, PageSection } from "@/components/layout/page-section"
import { AlarmSoundCard } from "@/features/alarms/components/settings/alarm-sound-card"
import { BackupsCard } from "@/features/backups/components/backups-card"
import { PreferencesCard } from "@/features/preferences/components/preferences-card"
import { ShortcutsSection } from "@/features/shortcuts/components/shortcuts-section"
import { TagsSection } from "@/features/tags/components/settings/tags-section"
import { UpdatesCard } from "@/features/updates/components/updates-card"
import { StatusesSection } from "@/features/workflow/components/settings/statuses-section"

export function SettingsPage() {
  const { search, matches } = useListSearch("Search settings...")

  return (
    <Page name="Settings" search={search}>
      <PageContent>
        {matches(
          "General theme dark light quick capture open nx-todo focus list shortcut notifications"
        ) && (
          <PageSection title="General">
            <PreferencesCard />
          </PageSection>
        )}
        {matches("Alarms tone sound volume loud quiet ring earphones") && (
          <PageSection title="Alarms">
            <AlarmSoundCard />
          </PageSection>
        )}
        {matches("Keyboard shortcuts keys") && <ShortcutsSection />}
        {matches(
          "Statuses columns board colors categories inactive backlog finished tasks done canceled"
        ) && <StatusesSection />}
        {matches("Tags labels colors") && <TagsSection />}
        {matches("Updates version new") && (
          <PageSection title="Updates">
            <UpdatesCard />
          </PageSection>
        )}
        {matches("Data backups export restore") && (
          <PageSection title="Data">
            <BackupsCard />
          </PageSection>
        )}
      </PageContent>
    </Page>
  )
}
