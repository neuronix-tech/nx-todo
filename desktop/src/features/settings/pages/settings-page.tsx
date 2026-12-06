import { useListSearch } from "@/hooks/data/use-list-search"

import { Page } from "@/components/layout/page"
import { PageContent, PageSection } from "@/components/layout/page-section"
import { BackupsCard } from "@/features/backups/components/backups-card"
import { PreferencesCard } from "@/features/preferences/components/preferences-card"
import { ShortcutsSection } from "@/features/shortcuts/components/shortcuts-section"
import { TagsCard } from "@/features/tags/components/settings/tags-card"
import { UpdatesCard } from "@/features/updates/components/updates-card"
import { StatusesSection } from "@/features/workflow/components/settings/statuses-section"

export function SettingsPage() {
  const { search, matches } = useListSearch("Search settings...")

  return (
    <Page name="Settings" search={search}>
      <PageContent>
        {matches("General theme dark light quick capture notifications") && (
          <PageSection title="General">
            <PreferencesCard />
          </PageSection>
        )}
        {matches("Keyboard shortcuts keys") && <ShortcutsSection />}
        {matches("Statuses columns board colors") && <StatusesSection />}
        {matches("Tags labels") && (
          <PageSection title="Tags">
            <TagsCard />
          </PageSection>
        )}
        {matches("Updates version new") && (
          <PageSection title="Updates">
            <UpdatesCard />
          </PageSection>
        )}
        {matches("Data backups export restore") && (
          <PageSection
            title="Data"
            description="All your data is stored on this Mac. nx-todo saves a backup every day and keeps it for two weeks."
          >
            <BackupsCard />
          </PageSection>
        )}
      </PageContent>
    </Page>
  )
}
