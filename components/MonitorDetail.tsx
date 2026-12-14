import { MonitorState, MonitorTarget } from '@/types/config'
import DetailChart from './DetailChart'
import DetailBar from './DetailBar'
import { getColor } from '@/util/color'
import { maintenances } from '@/uptime.config'
import { useTranslation } from 'react-i18next'

export default function MonitorDetail({
  monitor,
  state,
}: {
  monitor: MonitorTarget
  state: MonitorState
}) {
  const { t } = useTranslation('common')
  const latency = state.latency[monitor.id] ?? []
  const hasData = latency.length > 0

  const now = new Date()
  const hasMaintenance = maintenances
    .filter((m) => now >= new Date(m.start) && (!m.end || now <= new Date(m.end)))
    .find((maintenance) => maintenance.monitors?.includes(monitor.id))

  const incidents = state.incident[monitor.id] ?? []
  const lastIncident = incidents.length > 0 ? incidents[incidents.length - 1] : undefined
  const isDown = lastIncident ? lastIncident.end === null : false
  const tone = hasMaintenance ? 'maintenance' : !hasData ? 'unknown' : isDown ? 'down' : 'up'

  let uptimeValue = 100
  if (hasData && incidents.length > 0) {
    const totalTime = Date.now() / 1000 - incidents[0].start[0]
    let downTime = 0
    for (const incident of incidents) {
      downTime += (incident.end ?? Date.now() / 1000) - incident.start[0]
    }
    uptimeValue = ((totalTime - downTime) / totalTime) * 100
  }
  const uptimeLabel = `${uptimeValue.toFixed(3).replace(/\.?0+$/, '')}%`

  const pings = latency.map((point) => point.ping).filter((point) => point > 0)
  let avgPing: number | null = null
  let p95Ping: number | null = null
  if (pings.length > 0) {
    let sum = 0
    for (const ping of pings) sum += ping
    avgPing = Math.round(sum / pings.length)
    const sorted = [...pings]
    for (let i = 0; i < sorted.length; i++) {
      for (let j = 0; j < sorted.length - 1 - i; j++) {
        if (sorted[j] > sorted[j + 1]) {
          const tmp = sorted[j]
          sorted[j] = sorted[j + 1]
          sorted[j + 1] = tmp
        }
      }
    }
    p95Ping = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))]
  }

  const type =
    monitor.method === 'TCP_PING' ? 'TCP' : monitor.method === 'ICMP_PING' ? 'ICMP' : 'HTTP'

  const recent = latency.slice(-60)
  const lastChecked =
    recent.length > 0 ? new Date(recent[recent.length - 1].time * 1000).toLocaleString() : null

  return (
    <article className="card">
      <div className="card-row">
        <div className="card-lhs">
          <span className={`dot dot-${tone}`} />
          <div className="card-main">
            <div className="card-name" title={monitor.tooltip ?? undefined}>
              {monitor.statusPageLink ? (
                <a href={monitor.statusPageLink} target="_blank" rel="noreferrer">
                  {monitor.name}
                </a>
              ) : (
                monitor.name
              )}
            </div>
            <div className="card-type">{type}</div>
          </div>
        </div>
        {hasData && (
          <div className="card-percent" style={{ color: getColor(uptimeValue, true) }}>
            {uptimeLabel}
          </div>
        )}
      </div>

      {hasData ? (
        <>
          <div className="label">{t('Availability')} (90d)</div>
          <DetailBar monitor={monitor} state={state} />

          <div className="label">{t('Recent checks')}</div>
          <div className="strip strip-beats">
            {recent.map((point) => (
              <span
                key={point.time}
                className={`beat tip ${point.ping > 0 ? 'beat-up' : 'beat-down'}`}
                data-tip={`${new Date(point.time * 1000).toLocaleString()}\n${
                  point.ping > 0 ? `${point.ping} ms` : t('Down')
                }`}
              />
            ))}
          </div>

          <div className="foot">
            {[
              lastChecked ? `${t('Last checked')}: ${lastChecked}` : null,
              avgPing !== null ? `${t('avg')} ${avgPing}ms` : null,
              p95Ping !== null ? `${t('p95')} ${p95Ping}ms` : null,
            ]
              .filter(Boolean)
              .join(' · ')}
          </div>

          {!monitor.hideLatencyChart && <DetailChart monitor={monitor} state={state} />}
        </>
      ) : (
        <p className="foot">{t('No data available')}</p>
      )}
    </article>
  )
}
