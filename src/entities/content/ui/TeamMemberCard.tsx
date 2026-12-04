import { useTranslation } from 'react-i18next'
import { Badge, Photo, PhotoPlaceholder } from '@/shared/ui'
import type { TeamMember } from '../model'

/** Portrait, name, role and a short bio. Sample members carry an "Örnek" badge. */
export function TeamMemberCard({
  member,
  headingLevel = 3,
}: {
  member: TeamMember
  headingLevel?: 2 | 3
}) {
  const { t } = useTranslation('domain')
  const Heading = headingLevel === 2 ? 'h2' : 'h3'
  return (
    <article className="flex flex-col">
      <div className="relative">
        {member.photo ? (
          <Photo name={member.photo} className="aspect-[4/5] rounded-card" />
        ) : (
          <PhotoPlaceholder caption={t('team.photo', { name: member.name })} ratio="4/5" />
        )}
        {member.placeholder && (
          <Badge tone="neutral" className="absolute top-3 left-3">
            {t('team.sample')}
          </Badge>
        )}
      </div>
      <Heading className="mt-5 text-2xl">{member.name}</Heading>
      <p className="text-sm text-accent-ink">{t(`team.roles.${member.role}`)}</p>
      <p className="mt-3 leading-relaxed text-ink-muted">{member.bio}</p>
      <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm">
        <div className="flex gap-1.5">
          <dt className="text-ink-muted">{t('team.languages')}</dt>
          <dd>{member.languages.join(', ')}</dd>
        </div>
        {member.groupsLed !== null && (
          <div className="flex gap-1.5">
            <dt className="text-ink-muted">{t('team.groupsLed')}</dt>
            <dd className="tabular">{member.groupsLed}</dd>
          </div>
        )}
      </dl>
    </article>
  )
}
