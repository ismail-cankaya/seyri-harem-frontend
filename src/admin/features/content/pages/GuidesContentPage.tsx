import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ExternalLink, Plus } from 'lucide-react'
import { useDeleteGuideMutation, useGuidesQuery } from '@/entities/api'
import type { Guide } from '@/entities/content'
import { href } from '@/shared/routing'
import { Badge, Button } from '@/shared/ui'
import { EmptyState, ErrorState, PageLoading, Panel } from '@/admin/shared/ui'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { ContentHeader } from '../ui/ContentHeader'
import { GuideEditor } from '../ui/GuideEditor'
import { iconButton, RowActions } from '../ui/RowActions'

type Editing = { guide: Guide | null; key: number }

export function GuidesContentPage() {
  const { t } = useTranslation('adminContent')
  const guides = useGuidesQuery()
  const remove = useDeleteGuideMutation()
  const [editing, setEditing] = useState<Editing | null>(null)
  const [deleting, setDeleting] = useState<Guide | null>(null)

  const open = (guide: Guide | null) => setEditing({ guide, key: Date.now() })
  const closeDelete = () => {
    remove.reset()
    setDeleting(null)
  }

  const header = (
    <ContentHeader
      section="guides"
      actions={
        <Button size="sm" onClick={() => open(null)}>
          <Plus aria-hidden className="size-4" />
          {t('guides.add')}
        </Button>
      }
    />
  )
  if (guides.isError) {
    return (
      <>
        {header}
        <ErrorState onRetry={() => void guides.refetch()} />
      </>
    )
  }
  if (!guides.data) {
    return (
      <>
        {header}
        <PageLoading />
      </>
    )
  }

  return (
    <>
      {header}
      {guides.data.length === 0 ? (
        <EmptyState title={t('guides.empty.title')} body={t('guides.empty.body')} />
      ) : (
        <Panel
          title={t('guides.title')}
          actions={
            <span className="text-ink-muted tabular">
              {t('guides.count', { count: guides.data.length })}
            </span>
          }
          bodyClassName="p-0"
        >
          <ul className="divide-y divide-border">
            {guides.data.map((guide) => (
              <li
                key={guide.slug}
                className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-start sm:gap-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <p className="font-medium">{guide.title}</p>
                    <Badge tone="accent">{t(`guides.categories.${guide.category}`)}</Badge>
                    <span className="text-xs text-ink-muted tabular">
                      {t('guides.minutes', { count: guide.readingMinutes })}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm text-ink-muted">{guide.summary}</p>
                </div>
                <RowActions
                  subject={guide.title}
                  onEdit={() => open(guide)}
                  onDelete={() => setDeleting(guide)}
                  className="-ml-2 sm:ml-0"
                >
                  <a
                    href={href('guideDetail', { slug: guide.slug })}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`${t('viewOnSite')}: ${guide.title}`}
                    title={t('viewOnSite')}
                    className={iconButton}
                  >
                    <ExternalLink aria-hidden className="size-4" />
                  </a>
                </RowActions>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      {editing && (
        <GuideEditor
          key={editing.key}
          guide={editing.guide}
          open
          onClose={() => setEditing(null)}
        />
      )}
      <ConfirmDialog
        open={deleting !== null}
        title={t('guides.deleteTitle')}
        body={t('guides.deleteBody', { title: deleting?.title ?? '' })}
        confirmLabel={t('deleteDialog.confirm')}
        pending={remove.isPending}
        failed={remove.isError}
        onConfirm={() => deleting && remove.mutate(deleting.slug, { onSuccess: closeDelete })}
        onClose={closeDelete}
      />
    </>
  )
}
