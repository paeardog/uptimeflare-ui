import { MonitorState, MonitorTarget } from '@/types/config'
import MonitorDetail from './MonitorDetail'
import { pageConfig } from '@/uptime.config'
import { useTranslation } from 'react-i18next'

export default function MonitorList({
  monitors,
  state,
}: {
  monitors: MonitorTarget[]
  state: MonitorState
}) {
  const { t } = useTranslation('common')
  const group = pageConfig.group
  const groupedMonitor = group && Object.keys(group).length > 0

  if (!groupedMonitor) {
    return (
      <>
        <h2 className="section-title">{t('Services')}</h2>
        <div className="grid">
          {monitors.map((monitor) => (
            <MonitorDetail key={monitor.id} monitor={monitor} state={state} />
          ))}
        </div>
      </>
    )
  }

  return (
    <>
      <h2 className="section-title">{t('Services')}</h2>
      {Object.keys(group).map((groupName) => {
        const ids = group[groupName]
        const sorted = monitors
          .filter((monitor) => ids.includes(monitor.id))
          .sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id))
        if (!sorted.length) return null
        const online = sorted.filter(
          ({ id }) => state.latency[id]?.length && state.incident[id]?.slice(-1)[0]?.end !== null
        ).length
        const down = sorted.filter(
          ({ id }) => state.incident[id]?.slice(-1)[0]?.end === null
        ).length

        return (
          <section className="group" key={groupName}>
            <div className="group-head">
              <h3 className="group-name">{groupName}</h3>
              <span
                className="group-count"
                data-tone={
                  online === sorted.length
                    ? 'up'
                    : down === sorted.length
                    ? 'down'
                    : down
                    ? 'mixed'
                    : 'unknown'
                }
              >
                {online}/{sorted.length} {t('Operational')}
              </span>
            </div>
            <div className="grid">
              {sorted.map((monitor) => (
                <MonitorDetail key={monitor.id} monitor={monitor} state={state} />
              ))}
            </div>
          </section>
        )
      })}
    </>
  )
}
