import { useTranslation } from 'react-i18next'
import { useTeamQuery } from '@/entities/api'
import { TeamMemberCard, type TeamRole } from '@/entities/content'
import { whatsappHref } from '@/shared/config/site'
import { useSiteContact } from '@/shared/config/siteContact'
import { buttonClasses, Container, QueryError } from '@/shared/ui'

const ROLES: TeamRole[] = ['hoca', 'groupLeader', 'localGuide']

/** Who travels with the guests: hocas, group leaders and local guides. */
export function TeamPage() {
  const contact = useSiteContact()
  const { t } = useTranslation(['pages', 'common', 'domain'])
  const { data: team = [], isPending, isError, refetch } = useTeamQuery()
  const anyPlaceholder = team.some((member) => member.placeholder)

  return (
    <>
      <Container className="py-12 md:py-16">
        <h1 className="text-display-sm md:text-display-md">{t('common:pages.team')}</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-muted">{t('team.lead')}</p>
        {anyPlaceholder && (
          <p className="mt-6 max-w-2xl rounded-sm bg-warning/10 px-4 py-3 text-sm text-warning">
            {t('team.placeholderNote')}
          </p>
        )}

        {isError ? (
          <QueryError onRetry={() => void refetch()} className="mt-10" />
        ) : isPending ? (
          <div aria-busy="true" className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="aspect-[4/5] animate-pulse rounded-card bg-surface" />
            ))}
          </div>
        ) : (
          <ul className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {team.map((member) => (
              <li key={member.slug}>
                <TeamMemberCard member={member} headingLevel={2} />
              </li>
            ))}
          </ul>
        )}
      </Container>

      <section aria-labelledby="roles-title" className="bg-surface">
        <Container className="grid gap-10 py-14 md:py-20 lg:grid-cols-12">
          <h2 id="roles-title" className="text-3xl md:text-4xl lg:col-span-4">
            {t('team.rolesTitle')}
          </h2>
          <dl className="grid gap-8 lg:col-span-8">
            {ROLES.map((role) => (
              <div key={role} className="border-t-2 border-accent pt-5">
                <dt className="font-display text-xl font-bold uppercase">
                  {t(`domain:team.roles.${role}`)}
                </dt>
                <dd className="mt-3 max-w-prose leading-relaxed text-ink-muted">
                  {t(`team.roles.${role}`)}
                </dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <Container className="flex flex-col gap-4 py-14 md:flex-row md:items-center md:justify-between">
        <p className="max-w-xl text-lg">{t('team.ctaText')}</p>
        <a
          href={whatsappHref(t('common:whatsapp.defaultMessage'), contact)}
          target="_blank"
          rel="noreferrer"
          className={buttonClasses('whatsapp', 'lg')}
        >
          {t('team.cta')}
        </a>
      </Container>
    </>
  )
}
