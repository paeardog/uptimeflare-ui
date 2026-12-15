import { Line } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip as ChartTooltip,
  Legend,
  TimeScale,
} from 'chart.js'
import 'chartjs-adapter-moment'
import type { LatencyRecord } from '@/types/config'
import { codeToCountry } from '@/util/iata'
import { useThemeVar } from '@/util/useThemeVar'
import { useTranslation } from 'react-i18next'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  ChartTooltip,
  Legend,
  TimeScale
)

export default function DetailChart({ checks }: { checks: (LatencyRecord & { up: boolean })[] }) {
  const { t } = useTranslation('common')
  const lineColor = useThemeVar('--chart-line', '#64748b')
  const gridColor = useThemeVar('--chart-grid', 'rgba(100, 116, 139, 0.16)')
  const tickColor = useThemeVar('--chart-tick', '#94a3b8')
  const latencyData = checks.map((point) => ({
    x: point.time * 1000,
    y: point.up ? point.ping : null,
    loc: point.loc,
  }))

  let data = {
    datasets: [
      {
        data: latencyData,
        borderColor: lineColor,
        borderWidth: 2,
        radius: 0,
        cubicInterpolationMode: 'monotone' as const,
        tension: 0.4,
      },
    ],
  }

  let options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index' as const,
      intersect: false,
    },
    animation: {
      duration: 0,
    },
    plugins: {
      tooltip: {
        callbacks: {
          label: (item: any) => {
            if (item.parsed.y != null) {
              return `${item.parsed.y}ms (${codeToCountry(item.raw.loc)})`
            }
          },
        },
      },
      legend: {
        display: false,
      },
      title: {
        display: true,
        text: t('Response times'),
        align: 'start' as const,
        color: tickColor,
        font: {
          size: 12,
          family: 'Inter, "Noto Sans SC", sans-serif',
          weight: '400',
        },
      },
    },
    scales: {
      x: {
        type: 'time' as const,
        time: { displayFormats: { minute: 'HH:mm', hour: 'HH:mm' } },
        ticks: {
          source: 'auto' as const,
          maxRotation: 0,
          maxTicksLimit: 6,
          autoSkipPadding: 20,
          autoSkip: true,
          color: tickColor,
        },
        grid: {
          color: gridColor,
        },
      },
      y: {
        ticks: {
          color: tickColor,
        },
        grid: {
          color: gridColor,
        },
      },
    },
  }

  return (
    <div className="chart">
      <Line options={options} data={data} />
    </div>
  )
}
