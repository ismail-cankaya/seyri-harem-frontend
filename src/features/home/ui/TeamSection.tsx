import { useTranslation } from 'react-i18next'
import { useTeamQuery } from '@/entities/api'
import { PhotoPlaceholder, Section } from '@/shared/ui'

export function TeamSection() {
  const { t } = useTranslation('home')
  const { data: team = [] } = useTeamQuery()

  return (
    <Section id="team" title={t('team.title')} intro={t('team.intro')}>
      <ul className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
        {team.map((member, index) => (
          <li key={`${member.name}-${index}`}>
            <PhotoPlaceholder caption={t('team.photo', { name: member.name })} ratio="4/5" />
            <h3 className="mt-5 text-2xl">{member.name}</h3>
            <p className="text-sm text-accent-ink">{member.role}</p>
            <p className="mt-3 leading-relaxed text-ink-muted">{member.bio}</p>
          </li>
        ))}
      </ul>
    </Section>
  )
}
