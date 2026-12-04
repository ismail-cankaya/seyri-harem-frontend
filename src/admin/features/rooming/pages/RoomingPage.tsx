import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import { Download, ListChecks, Users } from 'lucide-react'
import {
  ApiError,
  useAssignRoomMutation,
  useAutoPlaceMutation,
  useLogExport,
  useRosterQuery,
} from '@/entities/api'
import { roomingPlan, type RoomingGuest } from '@/entities/booking'
import { cn } from '@/shared/lib/cn'
import { formatDateRange } from '@/shared/lib/date'
import { downloadFile } from '@/shared/lib/download'
import { toXlsx, XLSX_TYPE } from '@/shared/lib/xlsx'
import { Button, buttonClasses } from '@/shared/ui'
import { useCan } from '@/admin/shared/auth'
import { AdminLink } from '@/admin/shared/routing'
import {
  EmptyState,
  ErrorState,
  PageHeader,
  PageLoading,
  Panel,
  useRoomLabel,
} from '@/admin/shared/ui'
import { roomingSheet } from '../model/roomingSheet'
import { GuestChip } from '../ui/GuestChip'
import { RoomCard } from '../ui/RoomCard'

const MOVE_ERRORS = ['room_type', 'private_room', 'gender', 'capacity', 'not_shared'] as const

/** Rooms of one tour and who sleeps where; shared beds are placed here (ADR-0005). */
export function RoomingPage() {
  const { id = '' } = useParams()
  const { t } = useTranslation(['adminRooming', 'admin', 'adminTours', 'domain'])
  const roster = useRosterQuery(id)
  const assign = useAssignRoomMutation(id)
  const auto = useAutoPlaceMutation(id)
  const canExport = useCan('data.export')
  const logExport = useLogExport()
  const roomLabel = useRoomLabel()
  const [dragging, setDragging] = useState<RoomingGuest | null>(null)
  const [overWaiting, setOverWaiting] = useState(false)
  const [notice, setNotice] = useState('')

  const plan = useMemo(
    () =>
      roster.data
        ? roomingPlan(roster.data.tour, roster.data.bookings, roster.data.assignments)
        : null,
    [roster.data],
  )

  const crumbs = [{ label: t('admin:nav.calendar'), to: 'calendar' as const }]
  if (roster.error instanceof ApiError && roster.error.code === 'not_found') {
    return (
      <>
        <PageHeader title={t('title')} breadcrumbs={crumbs} />
        <EmptyState title={t('adminTours:notFound.title')} body={t('adminTours:notFound.body')} />
      </>
    )
  }
  if (roster.isError) {
    return (
      <>
        <PageHeader title={t('title')} breadcrumbs={crumbs} />
        <ErrorState onRetry={() => void roster.refetch()} />
      </>
    )
  }
  if (!roster.data || !plan) {
    return (
      <>
        <PageHeader title={t('title')} breadcrumbs={crumbs} />
        <PageLoading />
      </>
    )
  }

  const { tour } = roster.data
  const busy = assign.isPending || auto.isPending
  const placed = plan.rooms.reduce((sum, room) => sum + room.guests.length, 0)
  const total = placed + plan.unplaced.length
  const waitingShared = plan.unplaced.filter((guest) => guest.kind === 'shared').length

  const move = (guest: RoomingGuest, roomKey: string | null) => {
    setDragging(null)
    const name = `${guest.firstName} ${guest.lastName}`
    const room = plan.rooms.find((entry) => entry.key === roomKey)
    assign.mutate(
      { guestKey: guest.key, roomKey },
      {
        onSuccess: () =>
          setNotice(
            room ? t('moved', { name, room: roomLabel(room) }) : t('movedToWaiting', { name }),
          ),
      },
    )
  }

  const failure = assign.error ?? auto.error
  const errorCode = failure instanceof ApiError ? failure.message : ''
  const errorText = failure
    ? MOVE_ERRORS.find((code) => code === errorCode)
      ? t(`errors.${errorCode as (typeof MOVE_ERRORS)[number]}`)
      : t('errors.generic')
    : null

  const exportXlsx = () => {
    const sheet = roomingSheet(roster.data, plan, t as never, roomLabel)
    downloadFile(t('filename', { slug: tour.slug }), toXlsx([sheet]), XLSX_TYPE)
    logExport({ kind: 'rooming_xlsx', tourId: tour.id, rows: sheet.rows.length - 1 })
  }

  const chip = (guest: RoomingGuest, current: (typeof plan.rooms)[number] | null) => (
    <li key={guest.key}>
      <GuestChip
        guest={guest}
        plan={plan}
        current={current}
        roomLabel={roomLabel}
        disabled={busy}
        onMove={move}
        onDragStart={setDragging}
        onDragEnd={() => setDragging(null)}
      />
    </li>
  )

  return (
    <>
      <PageHeader
        title={t('title')}
        description={t('description', {
          tour: tour.title,
          dates: formatDateRange(tour.startDate, tour.endDate),
        })}
        breadcrumbs={crumbs}
        actions={
          <>
            <AdminLink
              to="manifest"
              params={{ id: tour.id }}
              className={buttonClasses('outline', 'sm')}
            >
              <Users aria-hidden className="size-4" />
              {t('manifest')}
            </AdminLink>
            {waitingShared > 0 && (
              <Button variant="outline" size="sm" disabled={busy} onClick={() => auto.mutate()}>
                <ListChecks aria-hidden className="size-4" />
                {t('autoPlace')}
              </Button>
            )}
            {canExport && total > 0 && (
              <Button size="sm" onClick={exportXlsx}>
                <Download aria-hidden className="size-4" />
                {t('export')}
              </Button>
            )}
          </>
        }
      />

      <p className="mb-2 max-w-3xl text-sm text-ink-muted">{t('intro')}</p>
      <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
        <span className="font-medium tabular">{t('summary', { placed, total })}</span>
        <output className="text-ink-muted empty:hidden">{notice}</output>
        {errorText && (
          <p role="alert" className="text-danger">
            {errorText}
          </p>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[18rem_1fr] lg:items-start">
        {/* The waiting list is also where a dragged guest is dropped to take them out of a room. */}
        <Panel
          title={t('waiting.title')}
          actions={<span className="text-ink-muted tabular">{plan.unplaced.length}</span>}
          className={cn('lg:sticky lg:top-20', overWaiting && 'border-primary')}
        >
          {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- mouse drop target; the select is the keyboard path */}
          <div
            onDragOver={(event) => {
              if (!dragging || !plan.rooms.some((room) => room.guests.includes(dragging))) return
              event.preventDefault()
              setOverWaiting(true)
            }}
            onDragLeave={() => setOverWaiting(false)}
            onDrop={(event) => {
              event.preventDefault()
              setOverWaiting(false)
              if (dragging) move(dragging, null)
            }}
            className="min-h-16"
          >
            {plan.unplaced.length === 0 ? (
              <p className="text-sm text-ink-muted">{t('waiting.empty')}</p>
            ) : (
              <ul className="flex flex-col gap-1.5">
                {plan.unplaced.map((guest) => chip(guest, null))}
              </ul>
            )}
            {dragging && plan.rooms.some((room) => room.guests.includes(dragging)) && (
              <p className="mt-2 rounded-sm border border-dashed border-primary/60 p-2 text-center text-xs text-ink-muted">
                {t('waiting.drop')}
              </p>
            )}
          </div>
        </Panel>

        <div className="flex min-w-0 flex-col gap-8">
          {tour.rooms.map((type) => {
            const rooms = plan.rooms.filter((room) => room.roomId === type.id)
            const count = (use: string) => rooms.filter((room) => room.use === use).length
            return (
              <section key={type.id} aria-labelledby={`type-${type.id}`}>
                <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                  <h2 id={`type-${type.id}`} className="text-base">
                    {t(`domain:roomType.${type.roomType}`)}
                  </h2>
                  <p className="text-xs text-ink-muted tabular">
                    {t('roomTypeSummary', {
                      count: rooms.length,
                      private: count('private'),
                      shared: count('shared'),
                      empty: count('empty'),
                    })}
                  </p>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
                  {rooms.map((room) => (
                    <RoomCard
                      key={room.key}
                      room={room}
                      label={roomLabel(room)}
                      dragging={dragging}
                      onDrop={() => dragging && move(dragging, room.key)}
                    >
                      {room.guests.map((guest) => chip(guest, room))}
                    </RoomCard>
                  ))}
                </div>
              </section>
            )
          })}
        </div>
      </div>
    </>
  )
}
