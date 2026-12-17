import { Area, AreaChart } from '@/components/charts/area-chart'
import { Grid } from '@/components/charts/grid'
import { ChartTooltip } from '@/components/charts/tooltip/chart-tooltip'
import { XAxis } from '@/components/charts/x-axis'
import { Card, CardContent, CardDescription, CardHeader } from '@/components/ui/card'
import { getStockMovementData, type StockMovement } from '@/views/dashboards/InventoryMockData'

const dateFormatter = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })
const formatDate = (date: string) => dateFormatter.format(new Date(`${date}T00:00:00Z`))

export default function StockMovementChart({ movements, dates }: { movements: StockMovement[]; dates: string[] }) {
  const chartData = getStockMovementData(movements, dates)
  const hasMovements = chartData.some(day => day.stockIn > 0 || day.stockOut > 0)

  return (
    <Card className='borderline-surface h-full min-w-0'>
      <CardHeader>
        <h2 className='text-base font-semibold'>Stock movement</h2>
        <CardDescription>Stock-in vs stock-out · Units per day</CardDescription>
      </CardHeader>
      <CardContent className='flex flex-1 flex-col'>
        {!hasMovements ? (
          <p className='text-muted-foreground flex min-h-72 flex-1 items-center justify-center'>
            No stock movements in this period.
          </p>
        ) : (
          <>
            <AreaChart
              className='min-h-72 flex-1'
              animationDuration={200}
              data={chartData.map(day => ({
                date: new Date(`${day.date}T00:00:00`),
                'Stock-in': day.stockIn,
                'Stock-out': day.stockOut
              }))}
            >
              <Grid horizontal />
              <Area dataKey='Stock-in' fill='var(--chart-line-primary)' fillOpacity={0.3} fadeEdges />
              <Area dataKey='Stock-out' fill='var(--chart-line-secondary)' fillOpacity={0.3} fadeEdges />
              <XAxis />
              <ChartTooltip />
            </AreaChart>
            <div className='flex justify-center gap-4 text-xs'>
              <span className='flex items-center gap-2'>
                <span className='bg-chart-line-primary size-2 rounded-full' />
                Stock-in
              </span>
              <span className='flex items-center gap-2'>
                <span className='bg-chart-line-secondary size-2' />
                Stock-out
              </span>
            </div>
            <div className='sr-only'>
              <table>
                <caption>Daily stock movement in units</caption>
                <thead>
                  <tr>
                    <th scope='col'>Date</th>
                    <th scope='col'>Stock-in</th>
                    <th scope='col'>Stock-out</th>
                  </tr>
                </thead>
                <tbody>
                  {chartData.map(day => (
                    <tr key={day.date}>
                      <th scope='row'>{formatDate(day.date)}</th>
                      <td>{day.stockIn}</td>
                      <td>{day.stockOut}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
