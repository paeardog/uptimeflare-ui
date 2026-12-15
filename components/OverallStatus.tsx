import { MaintenanceConfig, MonitorTarget } from '@/types/config'
import { useEffect, useState } from 'react'
import MaintenanceAlert from './MaintenanceAlert'
import { useTranslation } from 'react-i18next'

function useWindowVisibility() {
  const [isVisible, setIsVisible] = useState(true)
  useEffect(() => {
    const handleVisibilityChange = () => setIsVisible(document.visibilityState === 'visible')
    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange)
  }, [])
  return isVisible
}

export default function OverallStatus({
  state,
  maintenances,
  monitors,
}: {
  state: { overallUp: number; overallDown: number; lastUpdate: number }
  maintenances: MaintenanceConfig[]
  monitors: MonitorTarget[]
}) {
  const { t } = useTranslation('common')

  const total = state.overallUp + state.overallDown
  const tone =
    total === 0
      ? 'unknown'
      : state.overallUp === 0
      ? 'down'
      : state.overallDown === 0
      ? 'up'
      : 'mixed'

  let statusString = ''
  if (total === 0) {
    statusString = t('No data yet')
  } else if (state.overallUp === 0) {
    statusString = t('All systems not operational')
  } else if (state.overallDown === 0) {
    statusString = t('All systems operational')
  } else {
    statusString = t('Some systems not operational', { down: state.overallDown, total })
  }

  const [openTime] = useState(Math.round(Date.now() / 1000))
  const [currentTime, setCurrentTime] = useState(Math.round(Date.now() / 1000))
  const isWindowVisible = useWindowVisibility()

  useEffect(() => {
    const interval = setInterval(() => {
      if (!isWindowVisible) return
      const now = Math.floor(Date.now() / 1000)
      if (now - state.lastUpdate > 300 && now - openTime > 30) {
        window.location.reload()
      }
      setCurrentTime(now)
    }, 1000)
    return () => clearInterval(interval)
  }, [isWindowVisible, openTime, state.lastUpdate])

  const now = new Date()

  const activeMaintenances: (Omit<MaintenanceConfig, 'monitors'> & {
    monitors?: MonitorTarget[]
  })[] = maintenances
    .filter((m) => now >= new Date(m.start) && (!m.end || now <= new Date(m.end)))
    .map((maintenance) => ({
      ...maintenance,
      monitors: maintenance.monitors?.map(
        (monitorId) => monitors.find((mon) => monitorId === mon.id)!
      ),
    }))

  const upcomingMaintenances: (Omit<MaintenanceConfig, 'monitors'> & {
    monitors?: (MonitorTarget | undefined)[]
  })[] = maintenances
    .filter((m) => now < new Date(m.start))
    .map((maintenance) => ({
      ...maintenance,
      monitors: maintenance.monitors?.map(
        (monitorId) => monitors.find((mon) => monitorId === mon.id)!
      ),
    }))

  return (
    <>
      <section className="banner" data-tone={tone}>
        <div className="banner-top">
          <svg className="status-icon" viewBox="0 0 48 48" fill="none" aria-hidden="true">
            <circle cx="24" cy="24" r="22" fill="currentColor" />
            <path
              d={
                tone === 'up'
                  ? 'M14 24l7 7 13-14'
                  : tone === 'unknown'
                  ? 'M16 24h16'
                  : 'M24 14v12m0 7v.1'
              }
              stroke="var(--card)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <div>
            <h1 className="banner-title">{statusString}</h1>
            <div className="banner-sub">
              {t('Last updated on', {
                date: new Date(state.lastUpdate * 1000).toLocaleString(),
                seconds: Math.max(0, currentTime - state.lastUpdate),
              })}
            </div>
          </div>
        </div>

        <div className="summary">
          <span className="chip chip-up">
            <b>{state.overallUp}</b> {t('up')}
          </span>
          <span className="chip chip-down">
            <b>{state.overallDown}</b> {t('down')}
          </span>
          {activeMaintenances.length > 0 && (
            <span className="chip chip-maint">
              <b>{activeMaintenances.length}</b> {t('Maintenance')}
            </span>
          )}
        </div>
      </section>

      {activeMaintenances.map((maintenance, idx) => (
        <MaintenanceAlert key={`active-${idx}`} maintenance={maintenance} />
      ))}

      {upcomingMaintenances.length > 0 && (
        <details className="upcoming">
          <summary>{t('upcoming maintenance', { count: upcomingMaintenances.length })}</summary>
          {upcomingMaintenances.map((maintenance, idx) => (
            <MaintenanceAlert key={`upcoming-${idx}`} maintenance={maintenance} upcoming />
          ))}
        </details>
      )}
    </>
  )
}
