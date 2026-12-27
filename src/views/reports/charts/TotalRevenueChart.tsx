import { useMemo, useState } from 'react'
import { Money01Icon } from '@hugeicons/core-free-icons'
import { curveNatural } from 'd3-shape'

import { ChartLegendHoverProvider } from '@/components/charts/chart-legend-hover'
import { Grid } from '@/components/charts/grid'
import { Legend } from '@/components/charts/legend/legend'
import { LegendItem } from '@/components/charts/legend/legend-item'
import { LegendLabel } from '@/components/charts/legend/legend-label'
import { LegendMarker } from '@/components/charts/legend/legend-marker'
import { Line, LineChart } from '@/components/charts/line-chart'
import { ChartTooltip } from '@/components/charts/tooltip'
import { XAxis } from '@/components/charts/x-axis'
import { YAxis } from '@/components/charts/y-axis'
import { formatCount } from '@/views/reports/ReportsFormat'
import { getPurchaseOrderToday } from '@/views/pages/purchase-orders/PurchaseOrdersData'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { HugeiconsIcon } from '@/components/ui/hugeicons'

const months = ['This month', 'Last month'] as const
type Month = (typeof months)[number]
const totals = { 'This month': 20000, 'Last month': 19000 }

function revenueData(month: Month, today: string) {
  const date = new Date(today + 'T12:00:00')
  const monthIndex = date.getMonth() - (month === 'Last month' ? 1 : 0)
  const length = Math.min(date.getDate(), new Date(date.getFullYear(), monthIndex + 1, 0).getDate())
  const samples = Array.from({ length }, (_, day) => {
    const i = day + (month === 'Last month' ? 7 : 0)
    return {
      date: new Date(date.getFullYear(), monthIndex, day + 1),
      desktop: Math.max(
        10,
        Math.floor(
          180 + Math.sin(i / 4.77) * 38 + Math.cos(i / 1.7) * 24 + Math.sin(i / 0.61) * 14 + Math.cos(i / 0.31) * 8
        )
      ),
      mobile: Math.max(
        10,
        Math.floor(
          198 +
            Math.sin((i + 17) / 4.77) * 41 +
            Math.cos((i + 7) / 1.7) * 24 +
            Math.sin((i + 3) / 0.61) * 14 +
            Math.cos((i + 11) / 0.31) * 8
        )
      )
    }
  })
  const sum = samples.reduce((total, row) => total + row.desktop + row.mobile, 0)
  // Round cumulative shares so daily amounts add up to the displayed peso total.
  let weight = 0
  let allocated = 0
  function share(value: number) {
    weight += value
    const next = Math.round((totals[month] * weight) / sum)
    const amount = next - allocated
    allocated = next
    return amount
  }
  // Plot each channel's cumulative month-to-date revenue.
  let cumulativeDesktop = 0
  let cumulativeMobile = 0
  return samples.map(row => {
    cumulativeDesktop += share(row.desktop)
    cumulativeMobile += share(row.mobile)
    return { date: row.date, desktop: cumulativeDesktop, mobile: cumulativeMobile }
  })
}

const series = [
  { key: 'desktop', label: 'Desktop', color: 'var(--chart-1)' },
  { key: 'mobile', label: 'Mobile', color: 'var(--chart-2)' }
] as const

const enterTransition = { type: 'spring', duration: 1.1, bounce: 0.6 } as const
const formatPeso = (value: number) => `₱${formatCount(value)}`
const chartMargin = { top: 16, left: 64, right: 40 } as const

export default function TotalRevenueChart() {
  const [month, setMonth] = useState<Month>('This month')
  const other = month === 'This month' ? 'Last month' : 'This month'
  const today = getPurchaseOrderToday()
  const chartData = useMemo(() => revenueData(month, today), [month, today])
  const legendItems = series.map(item => ({ ...item, value: chartData[chartData.length - 1][item.key] }))
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)

  return (
    <div className='dashboard-kpis min-w-0'>
      <Card size='sm' className='borderline borderline-surface min-w-0 gap-0 py-0'>
        <CardHeader className='grow py-2.5'>
          <h2 className='flex items-center gap-2 font-semibold wrap-anywhere'>
            <HugeiconsIcon icon={Money01Icon} className='size-4 shrink-0' aria-hidden='true' />
            Total Revenue
          </h2>
        </CardHeader>
        <CardContent>
          <div
            className='mt-2 flex flex-wrap items-center justify-between gap-3'
            style={{ paddingLeft: chartMargin.left, paddingRight: chartMargin.right }}
          >
            <div className='flex flex-wrap items-baseline gap-2 tabular-nums' aria-live='polite'>
              <strong className='text-3xl font-semibold tracking-tight'>₱{formatCount(totals[month])}</strong>
              <span className='flex items-center gap-1.5 text-sm text-(--text-secondary)'>
                <Badge variant={totals[month] > totals[other] ? 'success' : 'destructive'}>
                  {totals[month] > totals[other] ? '↑' : '↓'} ₱{formatCount(totals[other])}
                </Badge>
                vs {other.toLowerCase()}
              </span>
            </div>
            <div
              role='group'
              aria-label='Revenue period'
              className='bg-chart-segment-background relative z-10 ml-auto grid grid-cols-2 rounded-full p-0.5'
            >
              {months.map(value => (
                <button
                  key={value}
                  type='button'
                  aria-pressed={value === month}
                  onClick={() => setMonth(value)}
                  className='relative cursor-pointer rounded-full px-3 py-1 text-xs font-medium text-(--text-secondary) after:absolute after:inset-x-0 after:-inset-y-2.5 focus-visible:outline-2 focus-visible:outline-(--focus-border) aria-pressed:bg-(--card-surface) aria-pressed:font-semibold aria-pressed:text-(--text-primary) aria-pressed:shadow-xs'
                >
                  {value}
                </button>
              ))}
            </div>
          </div>
          <ChartLegendHoverProvider hoveredIndex={hoveredIndex} onHoverChange={setHoveredIndex}>
            <LineChart
              data={chartData}
              animationDuration={enterTransition.duration * 1000}
              animationEasing='cubic-bezier(0.85, 0, 0.15, 1)'
              enterTransition={enterTransition}
              margin={chartMargin}
              yScaleDomainMax={totals[month]}
            >
              <Grid horizontal />
              {series.map(({ key, color }) => (
                <Line
                  key={key}
                  dataKey={key}
                  stroke={color}
                  curve={curveNatural}
                  strokeWidth={2}
                  fadeEdges
                  showHighlight
                />
              ))}
              <YAxis orientation='left' formatValue={formatPeso} />
              <XAxis />
              <ChartTooltip />
            </LineChart>
            <Legend
              items={legendItems}
              hoveredIndex={hoveredIndex}
              onHoverChange={setHoveredIndex}
              className='flex-row justify-center'
            >
              <LegendItem className='flex items-center gap-2'>
                <LegendMarker />
                <LegendLabel />
              </LegendItem>
            </Legend>
          </ChartLegendHoverProvider>
        </CardContent>
      </Card>
    </div>
  )
}
