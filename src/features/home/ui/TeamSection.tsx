import { useTranslation } from 'react-i18next'
import { useTeamQuery } from '@/entities/api'
import { TeamMemberCard } from '@/entities/content'
import { LocalizedLink } from '@/shared/routing'
import { buttonClasses, Section } from '@/shared/ui'

/** Three faces of the team on the home and about pages, linking to the full team page. */
export function TeamSection() {
  const { t } = useTranslation('home')
  const { data: team = [] } = useTeamQuery()

  return (
    <Section
      id="team"
      title={t('team.title')}
      intro={t('team.intro')}
      actions={
        <LocalizedLink to="team" className={buttonClasses('outline', 'md')}>
          {t('team.all')}
        </LocalizedLink>
      }
    >
      <ul className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
        {team.slice(0, 3).map((member) => (
          <li key={member.slug}>
            <TeamMemberCard member={member} />
          </li>
        ))}
      </ul>
    </Section>
  )
}
