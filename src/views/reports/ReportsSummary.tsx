import type { InventorySummary, SalesSummary } from '@/views/reports/ReportsData'
import { formatCentavos, formatCount } from '@/views/reports/ReportsFormat'
import ReportsState from '@/views/reports/ReportsStates'
import type { SectionState } from '@/views/reports/ReportsStates'
import {
  Alert02Icon,
  ClipboardIcon,
  PackageIcon,
  PackageRemoveIcon,
  ShoppingCart01Icon
} from '@hugeicons/core-free-icons'
import { withMockStatisticsHistory } from '@/views/dashboards/statistics/StatisticsData'
import StatisticsGrid from '@/views/dashboards/statistics/StatisticsGrid'

export default function ReportsSummary({
  sales,
  inventory,
  poSpendCentavos,
  onClearFilters,
  state
}: {
  sales: SalesSummary
  inventory: InventorySummary
  poSpendCentavos: number
  onClearFilters: () => void
  state: SectionState
}) {
  if (state !== 'ready') {
    return <ReportsState state={state} onClearFilters={onClearFilters} />
  }

  const statistics = withMockStatisticsHistory([
    {
      icon: ShoppingCart01Icon,
      label: 'Sales',
      description: 'Revenue from sales matching the report filters.',
      value: sales.revenueCentavos,
      formatValue: formatCentavos
    },
    {
      icon: ClipboardIcon,
      label: 'Orders',
      description: 'Sales records matching the report filters.',
      value: sales.orderCount,
      formatValue: formatCount
    },
    {
      icon: ShoppingCart01Icon,
      label: 'Avg order',
      description: 'Filtered sales revenue divided by the number of sales.',
      value: sales.averageOrderCentavos,
      formatValue: formatCentavos
    },
    {
      icon: PackageIcon,
      label: 'Stock value',
      description: 'Stock quantity multiplied by catalog price, summed across products.',
      value: inventory.inventoryValueCentavos,
      formatValue: formatCentavos
    },
    {
      icon: PackageIcon,
      label: 'Units',
      description: 'Units on hand in the selected categories.',
      value: inventory.totalUnits,
      formatValue: formatCount
    },
    {
      icon: Alert02Icon,
      label: 'Low stock',
      description: 'Products with units left below their reorder level.',
      value: inventory.lowStockCount,
      formatValue: formatCount,
      trend: 'down'
    },
    {
      icon: PackageRemoveIcon,
      label: 'Out of stock',
      description: 'Products with no units left.',
      value: inventory.outOfStockCount,
      formatValue: formatCount,
      trend: 'down'
    },
    {
      icon: ClipboardIcon,
      label: 'PO spend',
      description: 'Value of matching purchase orders across all statuses.',
      value: poSpendCentavos,
      formatValue: formatCentavos
    }
  ])

  return <StatisticsGrid label='Report statistics' statistics={statistics} className='sm:grid-cols-2 xl:grid-cols-4' />
}
