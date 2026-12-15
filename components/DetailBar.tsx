import { MonitorState, MonitorTarget } from '@/types/config'
import { getColor } from '@/util/color'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
const moment = require('moment')
require('moment-precise-range-plugin')

type DetailDay = {
  key: number
  dayStart: number
  percent: string
  downTime: number
  reasons: string[]
}

type ModalState = { title: string; lines: string[] } | null

export default function DetailBar({
  monitor,
  state,
}: {
  monitor: MonitorTarget
  state: MonitorState
}) {
  const { t } = useTranslation('common')
  const [modal, setModal] = useState<ModalState>(null)

  useEffect(() => {
    if (!modal) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModal(null)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [modal])

  const overlapLen = (x1: number, x2: number, y1: number, y2: number) => {
    return Math.max(0, Math.min(x2, y2) - Math.max(x1, y1))
  }

  const currentTime = state.lastUpdate
  const monitorStartTime =
    state.incident[monitor.id]?.[0]?.start?.[0] ??
    state.latency[monitor.id]?.[0]?.time ??
    currentTime
  const incidents = state.incident[monitor.id] ?? []

  const todayStart = new Date(currentTime * 1000)
  todayStart.setHours(0, 0, 0, 0)

  const days: DetailDay[] = []

  for (let i = 89; i >= 0; i--) {
    const date = new Date(todayStart)
    const dayStart = date.setDate(todayStart.getDate() - i) / 1000
    const dayEnd = date.setDate(date.getDate() + 1) / 1000

    const dayMonitorTime = overlapLen(dayStart, dayEnd, monitorStartTime, currentTime)
    let dayDownTime = 0

    let incidentReasons: string[] = []

    for (let incident of incidents) {
      const incidentStart = incident.start[0]
      const incidentEnd = incident.end ?? currentTime

      const overlap = overlapLen(dayStart, dayEnd, incidentStart, incidentEnd)
      dayDownTime += overlap

      if (overlap > 0) {
        for (let i = 0; i < incident.error.length; i++) {
          let partStart = incident.start[i]
          let partEnd =
            i === incident.error.length - 1 ? incident.end ?? currentTime : incident.start[i + 1]
          partStart = Math.max(partStart, dayStart)
          partEnd = Math.min(partEnd, dayEnd)

          if (overlapLen(dayStart, dayEnd, partStart, partEnd) > 0) {
            const startStr = new Date(partStart * 1000).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })
            const endStr = new Date(partEnd * 1000).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })
            incidentReasons.push(`[${startStr}-${endStr}] ${incident.error[i]}`)
          }
        }
      }
    }

    const dayPercent =
      dayMonitorTime > 0
        ? (Math.max(0, 1 - dayDownTime / dayMonitorTime) * 100).toPrecision(4)
        : 'NaN'

    days.push({
      key: i,
      dayStart,
      percent: dayPercent,
      downTime: dayDownTime,
      reasons: incidentReasons,
    })
  }

  const openDay = (day: DetailDay) => {
    if (day.downTime <= 0) return
    setModal({
      title: t('incidents at', {
        name: monitor.name,
        date: new Date(day.dayStart * 1000).toLocaleDateString(),
      }),
      lines: day.reasons,
    })
  }

  return (
    <>
      <div className="strip">
        {days.map((day, index) => {
          const hasData = !Number.isNaN(Number(day.percent))
          const tooltip = hasData
            ? `${t('percent at date', {
                percent: day.percent,
                date: new Date(day.dayStart * 1000).toLocaleDateString(),
              })}${
                day.downTime > 0
                  ? '\n' +
                    t('Down for', {
                      duration: moment.preciseDiff(moment(0), moment(day.downTime * 1000)),
                    })
                  : ''
              }`
            : t('No Data')

          return (
            <span
              key={day.key}
              className="cell tip"
              data-tip={tooltip}
              role={day.downTime > 0 ? 'button' : undefined}
              tabIndex={day.downTime > 0 ? 0 : undefined}
              aria-label={day.downTime > 0 ? tooltip.replace(/\n/g, ' ') : undefined}
              style={
                {
                  '--position': (index + 0.5) / days.length,
                  background: getColor(day.percent, false),
                  cursor: day.downTime > 0 ? 'pointer' : 'default',
                } as React.CSSProperties
              }
              onClick={() => openDay(day)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  openDay(day)
                }
              }}
            />
          )
        })}
      </div>

      <div className="strip-legend">
        <span>{new Date(days[0].dayStart * 1000).toLocaleDateString()}</span>
        <span>{todayStart.toLocaleDateString()}</span>
      </div>

      {modal && (
        <div className="modal-backdrop" onClick={() => setModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <span>{modal.title}</span>
              <button
                type="button"
                className="modal-close"
                onClick={() => setModal(null)}
                aria-label="close"
              >
                ×
              </button>
            </div>
            {modal.lines.map((line, idx) => (
              <div className="modal-line" key={idx}>
                {line}
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  )
}
