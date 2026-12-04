import { PageContainer } from "@/components/layout/page-container"
import { PageContent, PageSection } from "@/components/layout/page-section"
import { BackupsCard } from "@/features/backups/components/backups-card"
import { PreferencesCard } from "@/features/preferences/components/preferences-card"
import { ProjectsCard } from "@/features/projects/components/settings/projects-card"
import { ShortcutsSection } from "@/features/shortcuts/components/shortcuts-section"
import { TagsCard } from "@/features/tags/components/settings/tags-card"
import { StatusesSection } from "@/features/workflow/components/settings/statuses-section"

export function SettingsPage() {
  return (
    <PageContainer title="Settings">
      <PageContent>
        <PageSection title="General">
          <PreferencesCard />
        </PageSection>
        <ShortcutsSection />
        <StatusesSection />
        <PageSection title="Projects">
          <ProjectsCard />
        </PageSection>
        <PageSection title="Tags">
          <TagsCard />
        </PageSection>
        <PageSection
          title="Data"
          description="Everything lives on this Mac. A backup is saved every day and kept for two weeks."
        >
          <BackupsCard />
        </PageSection>
      </PageContent>
    </PageContainer>
  )
}
