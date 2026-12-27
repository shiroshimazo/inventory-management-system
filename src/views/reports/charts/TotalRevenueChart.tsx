import { useState } from 'react'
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
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { HugeiconsIcon } from '@/components/ui/hugeicons'

const chartData = Array.from({ length: 24 }, (_, i) => ({
  date: new Date(2024, 0, i + 1),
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
}))

const series = [
  { key: 'desktop', label: 'Desktop', color: 'var(--chart-1)' },
  { key: 'mobile', label: 'Mobile', color: 'var(--chart-2)' }
] as const
const legendItems = series.map(item => ({ ...item, value: chartData[chartData.length - 1][item.key] }))
const enterTransition = { type: 'spring', duration: 1.1, bounce: 0.6 } as const

export default function TotalRevenueChart() {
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
          <ChartLegendHoverProvider hoveredIndex={hoveredIndex} onHoverChange={setHoveredIndex}>
            <LineChart
              data={chartData}
              animationDuration={enterTransition.duration * 1000}
              animationEasing='cubic-bezier(0.85, 0, 0.15, 1)'
              enterTransition={enterTransition}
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
              <YAxis orientation='left' />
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
