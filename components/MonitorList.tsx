import { MonitorState, MonitorTarget } from '@/types/config'
import MonitorDetail from './MonitorDetail'
import { pageConfig } from '@/uptime.config'
import { useTranslation } from 'react-i18next'

function countDownCount(state: MonitorState, ids: string[]) {
  let downCount = 0
  for (let id of ids) {
    if (state.incident[id] === undefined || state.incident[id].length === 0) {
      continue
    }

    if (state.incident[id].slice(-1)[0].end === null) {
      downCount++
    }
  }
  return downCount
}

function getTone(state: MonitorState, ids: string[]) {
  const downCount = countDownCount(state, ids)
  if (downCount === 0) {
    return 'up'
  } else if (downCount === ids.length) {
    return 'down'
  } else {
    return 'mixed'
  }
}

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
        const downCount = countDownCount(state, ids)

        return (
          <section className="group" key={groupName}>
            <div className="group-head">
              <h3 className="group-name">{groupName}</h3>
              <span className="group-count" data-tone={getTone(state, ids)}>
                {ids.length - downCount}/{ids.length} {t('Operational')}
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
