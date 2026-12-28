import { PackageIcon } from '@hugeicons/core-free-icons'
import { useReducedMotion } from 'motion/react'

import {
  DEFAULT_ANIMATION_DURATION_MS,
  DEFAULT_ANIMATION_EASING,
  DEFAULT_CHART_ENTER_TRANSITION
} from '@/components/charts/animation'
import { Bar } from '@/components/charts/bar'
import { BarChart } from '@/components/charts/bar-chart'
import { BarXAxis } from '@/components/charts/bar-x-axis'
import { Grid } from '@/components/charts/grid'
import { ChartTooltip } from '@/components/charts/tooltip'
import { TrendLine } from '@/components/charts/trend-line'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { HugeiconsIcon } from '@/components/ui/hugeicons'
import { seedSales } from '@/views/pages/sales/SalesData'
import { getTopSellingProducts } from '@/views/reports/ReportsData'

const unitsLabel = 'Units sold (all dates)'
const chartData = getTopSellingProducts(seedSales)
  .slice(0, 5)
  .map(({ name, unitsSold }) => ({ product: name, [unitsLabel]: unitsSold }))

export default function PopularProductChart() {
  const reducedMotion = useReducedMotion()

  return (
    <div className='dashboard-kpis min-w-0'>
      <Card size='sm' className='borderline borderline-surface h-full min-w-0 gap-0 py-0'>
        <CardHeader className='py-2.5'>
          <h2 className='flex items-center gap-2 font-semibold wrap-anywhere'>
            <HugeiconsIcon icon={PackageIcon} className='size-4 shrink-0' aria-hidden='true' />
            Popular Product
          </h2>
        </CardHeader>
        <CardContent className='min-h-52 flex-1 [&>div:first-child]:h-full'>
          {chartData.length ? (
            <BarChart
              data={chartData}
              xDataKey='product'
              animationDuration={reducedMotion ? 0 : DEFAULT_ANIMATION_DURATION_MS}
              animationEasing={DEFAULT_ANIMATION_EASING}
              enterTransition={DEFAULT_CHART_ENTER_TRANSITION}
              barGap={0.2}
              orientation='horizontal'
              margin={{ left: 80 }}
            >
              <Grid horizontal />
              <Bar dataKey={unitsLabel} lineCap='round' fill='var(--chart-1)' fadedOpacity={0.3} groupGap={4} />
              <TrendLine dataKey={unitsLabel} stroke='oklch(1 0.4 29.869)' fadeEdges fadeEdgesLength={18} />
              <BarXAxis />
              <ChartTooltip showCrosshair />
            </BarChart>
          ) : (
            <p>No products sold.</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
