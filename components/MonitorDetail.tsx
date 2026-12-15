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

  const end = state.lastUpdate
  const firstDay = new Date(end * 1000)
  firstDay.setHours(0, 0, 0, 0)
  firstDay.setDate(firstDay.getDate() - 89)
  const start = Math.max(
    firstDay.getTime() / 1000,
    incidents[0]?.start[0] ?? latency[0]?.time ?? end
  )
  const downTime = incidents.reduce(
    (sum, incident) =>
      sum + Math.max(0, Math.min(incident.end ?? end, end) - Math.max(incident.start[0], start)),
    0
  )
  const uptimeValue = end > start ? Math.max(0, 100 * (1 - downTime / (end - start))) : NaN
  const uptimeLabel = Number.isFinite(uptimeValue) ? Number(uptimeValue.toFixed(3)) + '%' : '—'

  // A failed response (including a timeout) can still have positive latency.
  // Both series are stored in chronological order, with exclusive incident ends.
  let index = 0
  const checks = latency.map((point) => {
    while (index < incidents.length && (incidents[index].end ?? Infinity) <= point.time) index++
    const failed = incidents[index] ? incidents[index].start[0] <= point.time : false
    return { ...point, up: incidents.length ? !failed : point.ping > 0 }
  })
  const pings = checks
    .filter((point) => point.up)
    .map((point) => point.ping)
    .sort((a, b) => a - b)
  const avgPing = pings.length
    ? Math.round(pings.reduce((sum, ping) => sum + ping, 0) / pings.length)
    : null
  const p95Ping = pings.length ? pings[Math.ceil(pings.length * 0.95) - 1] : null

  const type =
    monitor.method === 'TCP_PING' ? 'TCP' : monitor.method === 'ICMP_PING' ? 'ICMP' : 'HTTP'

  const recent = checks.slice(-60)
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
            <div className="card-type">
              {type} ·{' '}
              {hasMaintenance
                ? t('Maintenance')
                : !hasData
                ? t('No Data')
                : isDown
                ? t('Down')
                : t('Operational')}
            </div>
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
            {recent.map((point, i) => (
              <span
                key={point.time}
                style={{ '--position': (i + 0.5) / recent.length } as React.CSSProperties}
                className={`beat tip ${point.up ? 'beat-up' : 'beat-down'}`}
                data-tip={`${new Date(point.time * 1000).toLocaleString()}\n${
                  point.up ? `${point.ping} ms` : t('Down')
                }`}
              />
            ))}
          </div>

          <div className="foot">
            <span title={lastChecked ?? undefined}>
              {t('Last checked')}{' '}
              {new Date(recent[recent.length - 1].time * 1000).toLocaleTimeString()}
            </span>
            {avgPing !== null && (
              <span>
                {t('avg')} <b>{avgPing} ms</b>
              </span>
            )}
            {p95Ping !== null && (
              <span>
                {t('p95')} <b>{p95Ping} ms</b>
              </span>
            )}
          </div>

          {!monitor.hideLatencyChart && <DetailChart checks={checks} />}
        </>
      ) : (
        <p className="foot">{t('No data available')}</p>
      )}
    </article>
  )
}
