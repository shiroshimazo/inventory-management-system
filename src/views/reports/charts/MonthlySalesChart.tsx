import { useState } from 'react'
import { ClipboardIcon, Money01Icon, ShoppingCart01Icon } from '@hugeicons/core-free-icons'
import { curveNatural } from 'd3-shape'
import { useReducedMotion } from 'motion/react'

import {
  DEFAULT_ANIMATION_DURATION_MS,
  DEFAULT_ANIMATION_EASING,
  DEFAULT_CHART_ENTER_TRANSITION
} from '@/components/charts/animation'
import { Bar } from '@/components/charts/bar'
import { BarChart } from '@/components/charts/bar-chart'
import { BarXAxis } from '@/components/charts/bar-x-axis'
import { ChartLegendHoverProvider } from '@/components/charts/chart-legend-hover'
import { Grid } from '@/components/charts/grid'
import { Legend } from '@/components/charts/legend/legend'
import { LegendItem } from '@/components/charts/legend/legend-item'
import { LegendLabel } from '@/components/charts/legend/legend-label'
import { LegendMarker } from '@/components/charts/legend/legend-marker'
import { Line, LineChart } from '@/components/charts/line-chart'
import { ChartTooltip, TooltipContent } from '@/components/charts/tooltip'
import { XAxis } from '@/components/charts/x-axis'
import { YAxis } from '@/components/charts/y-axis'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { HugeiconsIcon } from '@/components/ui/hugeicons'
import { formatCount } from '@/views/reports/ReportsFormat'
import { months, type Month, type getMonthlySales } from './MonthlySalesData'

const series = [
  { key: 'thisMonth', label: 'This month', color: 'var(--chart-1)' },
  { key: 'lastMonth', label: 'Last month', color: 'var(--chart-2)' }
] as const

const enterTransition = { type: 'spring', duration: 1.1, bounce: 0.6 } as const
const formatPeso = (value: number) => `₱${formatCount(value)}`
const revenueMargin = { top: 16, left: 64, right: 40 }
const averageMargin = { top: 16, left: 56, right: 12 }

type SalesComparison = ReturnType<typeof getMonthlySales>['revenue']

function MonthSummary({
  summary,
  margin,
  periodLabel
}: {
  summary: SalesComparison['summary']
  margin: typeof revenueMargin
  periodLabel: string
}) {
  const [month, setMonth] = useState<Month>('This month')
  const other = month === 'This month' ? 'Last month' : 'This month'

  return (
    <div
      className='mt-2 flex flex-wrap items-center justify-between gap-3'
      style={{ paddingLeft: margin.left, paddingRight: margin.right }}
    >
      <div className='flex flex-wrap items-baseline gap-2 tabular-nums' aria-live='polite'>
        <strong className='text-3xl font-semibold tracking-tight'>{formatPeso(summary[month])}</strong>
        <span className='flex items-center gap-1.5 text-sm text-(--text-secondary)'>
          <Badge variant={summary[month] > summary[other] ? 'success' : 'destructive'}>
            {summary[month] > summary[other] ? '↑' : '↓'} {formatPeso(summary[other])}
          </Badge>
          vs {other.toLowerCase()}
        </span>
      </div>
      <div
        role='group'
        aria-label={periodLabel}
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
  )
}

const chartIcons = {
  'Total Revenue': Money01Icon,
  'Average Order Value': ClipboardIcon,
  'Average Sales': ShoppingCart01Icon
}

export default function MonthlySalesChart({
  title,
  comparison
}: {
  title: keyof typeof chartIcons
  comparison: SalesComparison
}) {
  const { data, summary } = comparison
  const isRevenue = title === 'Total Revenue'
  const margin = isRevenue ? revenueMargin : averageMargin
  const dayLabels = data.map(row => `Day ${row.day}`)
  const legendItems = series.map(item => ({ ...item, value: summary[item.label] }))
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const reducedMotion = useReducedMotion()
  const chartProps = {
    data,
    margin,
    className: isRevenue ? 'grow' : 'min-h-56 shrink-0',
    animationDuration: reducedMotion ? 0 : DEFAULT_ANIMATION_DURATION_MS,
    animationEasing: DEFAULT_ANIMATION_EASING,
    accessibility: {
      label: title,
      names: { thisMonth: 'This month', lastMonth: 'Last month' },
      formatValue: formatPeso
    }
  }
  const tooltip = (
    <ChartTooltip
      showCrosshair
      dateLabels={dayLabels}
      content={({ point, index }) => (
        <TooltipContent
          title={dayLabels[index]}
          rows={series.map(({ key, label, color }) => {
            const value = point[key]
            return { color, label, value: typeof value === 'number' ? formatPeso(value) : 'No data' }
          })}
        />
      )}
    />
  )

  return (
    <div className={isRevenue ? 'dashboard-kpis min-w-0 lg:row-span-2' : 'dashboard-kpis min-w-0'}>
      <Card size='sm' className='borderline borderline-surface h-full min-w-0 gap-0 py-0'>
        <CardHeader className='py-2.5'>
          <h2 className='flex items-center gap-2 font-semibold wrap-anywhere'>
            <HugeiconsIcon icon={chartIcons[title]} className='size-4 shrink-0' aria-hidden='true' />
            {title}
          </h2>
        </CardHeader>
        <CardContent className='flex grow flex-col'>
          <MonthSummary
            summary={summary}
            margin={margin}
            periodLabel={isRevenue ? 'Revenue period' : `${title} period`}
          />
          {title === 'Average Order Value' ? (
            <BarChart {...chartProps} xDataKey='day' enterTransition={DEFAULT_CHART_ENTER_TRANSITION} barGap={0.2}>
              <Grid horizontal />
              {series.map(({ key, color }) => (
                <Bar key={key} dataKey={key} lineCap='round' fill={color} fadedOpacity={0.3} groupGap={4} />
              ))}
              <YAxis orientation='left' formatValue={formatPeso} />
              <BarXAxis />
              {tooltip}
            </BarChart>
          ) : (
            <ChartLegendHoverProvider hoveredIndex={hoveredIndex} onHoverChange={setHoveredIndex}>
              <LineChart {...chartProps} enterTransition={enterTransition}>
                <Grid horizontal />
                {series.map(({ key, color }) => (
                  <Line
                    key={key}
                    dataKey={key}
                    stroke={color}
                    strokeDasharray={key === 'lastMonth' ? '6 4' : undefined}
                    curve={curveNatural}
                    strokeWidth={2}
                    fadeEdges
                    showHighlight
                  />
                ))}
                <YAxis orientation='left' formatValue={formatPeso} />
                <XAxis labels={data.map(row => String(row.day))} />
                {tooltip}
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
          )}
        </CardContent>
      </Card>
    </div>
  )
}
