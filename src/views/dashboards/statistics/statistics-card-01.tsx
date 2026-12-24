import { subDays } from 'date-fns'

import { shortDateFmt } from '@/components/charts/chart-formatters'
import { AreaSparkline, type SparklineBaseProps } from '@/components/charts/sparkline'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { HugeiconsIcon } from '@/components/ui/hugeicons'
import { TooltipHint } from '@/components/ui/tooltip'
import type { Statistic, StatisticsPoint } from './StatisticsData'

type StatisticsCardProps = {
  statistic: Statistic
  sparklineProps: Pick<SparklineBaseProps<StatisticsPoint>, 'hoverIndex' | 'onHoverChange'>
}

const trendStyles = {
  up: { color: 'var(--up-text)', badge: 'success' },
  down: { color: 'var(--down-text)', badge: 'destructive' },
  flat: { color: 'var(--text-muted)', badge: 'secondary' }
} as const

const sparklineHeight = 60
const snappyHoverSpring = { stiffness: 600, damping: 45 }
const countFormatter = new Intl.NumberFormat()
const formatCount = (value: number) => countFormatter.format(value)

export default function StatisticsCard({ statistic, sparklineProps }: StatisticsCardProps) {
  const { label, icon, value, data, formatValue = formatCount } = statistic
  const latest = data.at(-1)?.value ?? value
  const delta = latest - (statistic.comparison?.value ?? data[0]?.value ?? latest)
  const trend = trendStyles[delta > 0 ? 'up' : delta < 0 ? 'down' : 'flat']
  const deltaSign = delta > 0 ? '+' : delta < 0 ? '−' : ''
  const lastIndex = data.length - 1
  const selectedIndex = sparklineProps.hoverIndex ?? lastIndex
  const selectedValue = data[selectedIndex]?.value ?? latest
  const offset = lastIndex - selectedIndex
  const today = new Date()
  const selectedDate =
    statistic.comparison?.interval === 'monthly' && offset > 0
      ? new Date(today.getFullYear(), today.getMonth() - offset + 1, 0)
      : subDays(today, offset)
  const dateLabel = shortDateFmt.format(selectedDate)

  function selectPoint(index: number | null) {
    sparklineProps.onHoverChange?.(index, index === null ? null : (data[index] ?? null))
  }

  return (
    <Card size='sm' className='borderline borderline-surface min-w-0 gap-0 py-0'>
      <CardHeader className='grow py-2.5'>
        <TooltipHint text={statistic.description} side='bottom'>
          <h2
            tabIndex={0}
            aria-description={statistic.description}
            className='flex cursor-help items-center gap-2 font-semibold wrap-anywhere'
          >
            <HugeiconsIcon icon={icon} className='size-4 shrink-0' aria-hidden='true' />
            {label}
          </h2>
        </TooltipHint>
      </CardHeader>
      <CardContent className='@container flex min-w-0 flex-col gap-1'>
        <div className='flex flex-col gap-1 tabular-nums'>
          <div className='flex flex-wrap items-center justify-between gap-x-2'>
            <span className='text-3xl leading-8 font-semibold tracking-tight'>{formatValue(selectedValue)}</span>
            {data.length > 0 && (
              <span className='text-muted-foreground ml-auto text-xs whitespace-nowrap'>{dateLabel}</span>
            )}
          </div>
          {data.length > 0 && (
            <div className='flex flex-wrap items-center gap-x-[5px]'>
              <Badge variant={trend.badge} className='@max-[160px]:px-1'>
                <span className='sr-only'>Mock change </span>
                {deltaSign}
                {formatValue(Math.abs(delta))}
              </Badge>
              <span className='text-muted-foreground text-xs leading-4 @max-[160px]:tracking-tight'>
                {statistic.comparison?.label ?? 'vs last day'}
              </span>
            </div>
          )}
        </div>
        {data.length > 0 && (
          <div className='relative rounded-sm focus-within:outline focus-within:outline-(--focus-border)'>
            <AreaSparkline
              data={data}
              dataKey='value'
              height={sparklineHeight}
              color={trend.color}
              aria-label={`${label} mock trend`}
              animate={false}
              crosshair='gradient'
              springConfig={snappyHoverSpring}
              fill='gradient'
              {...sparklineProps}
            />
            <input
              type='range'
              className='sr-only'
              min={0}
              max={lastIndex}
              value={selectedIndex}
              aria-label={`Explore ${label} mock trend`}
              aria-valuetext={`${dateLabel}, ${formatValue(selectedValue)}, point ${selectedIndex + 1} of ${data.length}`}
              onFocus={() => selectPoint(selectedIndex)}
              onChange={event => selectPoint(event.currentTarget.valueAsNumber)}
              onBlur={() => selectPoint(null)}
            />
          </div>
        )}
      </CardContent>
    </Card>
  )
}
