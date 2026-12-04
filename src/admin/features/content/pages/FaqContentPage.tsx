import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ArrowDown, ArrowUp, Plus } from 'lucide-react'
import { useDeleteFaqMutation, useFaqsQuery, useMoveFaqMutation } from '@/entities/api'
import { FAQ_CATEGORIES, type Faq, type FaqCategory } from '@/entities/content'
import { Badge, Button } from '@/shared/ui'
import { ErrorState, PageLoading, Panel } from '@/admin/shared/ui'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { ContentHeader } from '../ui/ContentHeader'
import { FaqEditor } from '../ui/FaqEditor'
import { iconButton, RowActions } from '../ui/RowActions'

type Editing = { faq: Faq | null; category: FaqCategory; key: number }

export function FaqContentPage() {
  const { t } = useTranslation(['adminContent', 'domain'])
  const faqs = useFaqsQuery()
  const move = useMoveFaqMutation()
  const remove = useDeleteFaqMutation()
  const [editing, setEditing] = useState<Editing | null>(null)
  const [deleting, setDeleting] = useState<Faq | null>(null)

  const open = (faq: Faq | null, category: FaqCategory = 'general') =>
    setEditing({ faq, category, key: Date.now() })
  const closeDelete = () => {
    remove.reset()
    setDeleting(null)
  }

  const header = (
    <ContentHeader
      section="faq"
      actions={
        <Button size="sm" onClick={() => open(null)}>
          <Plus aria-hidden className="size-4" />
          {t('faq.add')}
        </Button>
      }
    />
  )
  if (faqs.isError) {
    return (
      <>
        {header}
        <ErrorState onRetry={() => void faqs.refetch()} />
      </>
    )
  }
  if (!faqs.data) {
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
      <div className="flex flex-col gap-5">
        {FAQ_CATEGORIES.map((category) => {
          const items = faqs.data.filter((faq) => faq.category === category)
          return (
            <Panel
              key={category}
              title={t(`faq.categories.${category}`)}
              bodyClassName="p-0"
              actions={
                <>
                  <span className="text-ink-muted tabular">
                    {t('faq.count', { count: items.length })}
                  </span>
                  <button
                    type="button"
                    onClick={() => open(null, category)}
                    aria-label={`${t('faq.add')}: ${t(`faq.categories.${category}`)}`}
                    title={t('faq.add')}
                    className={iconButton}
                  >
                    <Plus aria-hidden className="size-4" />
                  </button>
                </>
              }
            >
              {items.length === 0 ? (
                <p className="px-5 py-4 text-sm text-ink-muted">{t('faq.emptyCategory')}</p>
              ) : (
                <ol className="divide-y divide-border">
                  {items.map((faq, index) => (
                    <li
                      key={faq.id}
                      className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-start sm:gap-4"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-medium">{faq.question}</p>
                        <p className="mt-1 line-clamp-2 text-sm text-ink-muted">{faq.answer}</p>
                        {(faq.onTours || faq.packageTiers?.length) && (
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {faq.onTours && <Badge tone="accent">{t('faq.onTours')}</Badge>}
                            {faq.packageTiers?.length ? (
                              <Badge>
                                {t('faq.onTiers', {
                                  tiers: faq.packageTiers
                                    .map((tier) => t(`domain:packageTier.${tier}`))
                                    .join(', '),
                                })}
                              </Badge>
                            ) : null}
                          </div>
                        )}
                      </div>
                      <RowActions
                        subject={faq.question}
                        onEdit={() => open(faq)}
                        onDelete={() => setDeleting(faq)}
                        className="-ml-2 sm:ml-0"
                      >
                        <button
                          type="button"
                          onClick={() => move.mutate({ id: faq.id, direction: 'up' })}
                          disabled={index === 0 || move.isPending}
                          aria-label={`${t('faq.moveUp')}: ${faq.question}`}
                          title={t('faq.moveUp')}
                          className={iconButton}
                        >
                          <ArrowUp aria-hidden className="size-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => move.mutate({ id: faq.id, direction: 'down' })}
                          disabled={index === items.length - 1 || move.isPending}
                          aria-label={`${t('faq.moveDown')}: ${faq.question}`}
                          title={t('faq.moveDown')}
                          className={iconButton}
                        >
                          <ArrowDown aria-hidden className="size-4" />
                        </button>
                      </RowActions>
                    </li>
                  ))}
                </ol>
              )}
            </Panel>
          )
        })}
      </div>

      {editing && (
        <FaqEditor
          key={editing.key}
          faq={editing.faq}
          category={editing.category}
          open
          onClose={() => setEditing(null)}
        />
      )}
      <ConfirmDialog
        open={deleting !== null}
        title={t('faq.deleteTitle')}
        body={t('faq.deleteBody', { question: deleting?.question ?? '' })}
        confirmLabel={t('deleteDialog.confirm')}
        pending={remove.isPending}
        failed={remove.isError}
        onConfirm={() => deleting && remove.mutate(deleting.id, { onSuccess: closeDelete })}
        onClose={closeDelete}
      />
    </>
  )
}
