import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Info, Plus } from 'lucide-react'
import { useDeleteTestimonialMutation, useTestimonialsQuery } from '@/entities/api'
import type { Testimonial } from '@/entities/content'
import { Badge, Button, Photo } from '@/shared/ui'
import { EmptyState, ErrorState, PageLoading } from '@/admin/shared/ui'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { ContentHeader } from '../ui/ContentHeader'
import { RowActions } from '../ui/RowActions'
import { TestimonialEditor } from '../ui/TestimonialEditor'

type Editing = { testimonial: Testimonial | null; key: number }

export function TestimonialsContentPage() {
  const { t } = useTranslation(['adminContent', 'domain'])
  const testimonials = useTestimonialsQuery()
  const remove = useDeleteTestimonialMutation()
  const [editing, setEditing] = useState<Editing | null>(null)
  const [deleting, setDeleting] = useState<Testimonial | null>(null)

  const open = (testimonial: Testimonial | null) => setEditing({ testimonial, key: Date.now() })
  const closeDelete = () => {
    remove.reset()
    setDeleting(null)
  }

  const header = (
    <ContentHeader
      section="testimonials"
      actions={
        <Button size="sm" onClick={() => open(null)}>
          <Plus aria-hidden className="size-4" />
          {t('testimonials.add')}
        </Button>
      }
    />
  )
  if (testimonials.isError) {
    return (
      <>
        {header}
        <ErrorState onRetry={() => void testimonials.refetch()} />
      </>
    )
  }
  if (!testimonials.data) {
    return (
      <>
        {header}
        <PageLoading />
      </>
    )
  }

  const anyPlaceholder = testimonials.data.some((testimonial) => testimonial.placeholder)

  return (
    <>
      {header}
      {anyPlaceholder && (
        <p className="mb-5 flex items-start gap-2.5 rounded-card border border-border bg-surface px-4 py-3 text-sm text-ink-muted">
          <Info aria-hidden className="mt-0.5 size-4 shrink-0 text-ink" />
          {t('testimonials.placeholderNotice')}
        </p>
      )}
      {testimonials.data.length === 0 ? (
        <EmptyState title={t('testimonials.empty.title')} body={t('testimonials.empty.body')} />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {testimonials.data.map((testimonial) => (
            <li
              key={testimonial.id}
              className="flex gap-4 rounded-card border border-border bg-surface-raised p-4"
            >
              <Photo
                name={testimonial.photo}
                decorative
                className="hidden aspect-[3/4] w-20 shrink-0 overflow-hidden rounded-sm bg-surface sm:block"
              />
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">
                      {testimonial.name}
                      <span className="font-normal text-ink-muted"> · {testimonial.city}</span>
                    </p>
                    <p className="truncate text-xs text-ink-muted">
                      {testimonial.tourTitle}
                      {testimonial.packageTier &&
                        ` · ${t(`domain:packageTier.${testimonial.packageTier}`)}`}
                    </p>
                  </div>
                  <RowActions
                    subject={testimonial.name}
                    onEdit={() => open(testimonial)}
                    onDelete={() => setDeleting(testimonial)}
                    className="-mt-1.5 -mr-1.5"
                  />
                </div>
                <blockquote className="mt-2 line-clamp-4 text-sm text-ink-muted">
                  {testimonial.quote}
                </blockquote>
                {testimonial.placeholder && (
                  <div className="mt-auto pt-3">
                    <Badge>{t('testimonials.placeholder')}</Badge>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <TestimonialEditor
          key={editing.key}
          testimonial={editing.testimonial}
          open
          onClose={() => setEditing(null)}
        />
      )}
      <ConfirmDialog
        open={deleting !== null}
        title={t('testimonials.deleteTitle')}
        body={t('testimonials.deleteBody', { name: deleting?.name ?? '' })}
        confirmLabel={t('deleteDialog.confirm')}
        pending={remove.isPending}
        failed={remove.isError}
        onConfirm={() => deleting && remove.mutate(deleting.id, { onSuccess: closeDelete })}
        onClose={closeDelete}
      />
    </>
  )
}
