import { BoxesIcon, Calculator01Icon, Invoice01Icon, Money01Icon, PackageIcon } from '@hugeicons/core-free-icons'
import { withMockStatisticsHistory } from '@/views/dashboards/statistics/StatisticsData'
import StatisticsGrid from '@/views/dashboards/statistics/StatisticsGrid'
import { fruitProducts } from '../products/FruitProductsData'
import { getSaleItemCount, getSaleTotal, priceFormatter, type Sale } from './SalesData'

export default function SalesSummary({ sales }: { sales: Sale[] }) {
  const unitsSold = sales.reduce((total, sale) => total + getSaleItemCount(sale), 0)
  const salesTotal = sales.reduce((total, sale) => total + getSaleTotal(sale), 0)
  const productsSold = new Set(sales.flatMap(sale => sale.lines.map(line => line.productId))).size
  const summary = withMockStatisticsHistory([
    {
      label: 'Sales records',
      description: 'Number of recorded sales, regardless of item count.',
      value: sales.length,
      icon: Invoice01Icon
    },
    { label: 'Units sold', description: 'Total item quantity across all sales.', value: unitsSold, icon: BoxesIcon },
    {
      label: 'Total sales',
      description: 'Combined value of all recorded sales.',
      value: salesTotal,
      icon: Money01Icon,
      formatValue: priceFormatter.format
    },
    {
      label: 'Average sale value',
      description: 'Total sales divided by the number of sales records.',
      value: sales.length ? salesTotal / sales.length : 0,
      icon: Calculator01Icon,
      formatValue: priceFormatter.format
    },
    {
      label: 'Products sold',
      description: `Distinct products with at least one recorded sale, out of ${fruitProducts.length} catalog products.`,
      value: productsSold,
      icon: PackageIcon
    }
  ])

  return <StatisticsGrid label='Sales summary' statistics={summary} className='sm:grid-cols-2 xl:grid-cols-5' />
}
