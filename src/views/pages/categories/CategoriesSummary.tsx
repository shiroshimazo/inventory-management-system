import { CancelCircleIcon, CheckmarkCircle02Icon, Money01Icon, PackageIcon, Tag01Icon } from '@hugeicons/core-free-icons'
import { withMockStatisticsHistory } from '@/views/dashboards/statistics/StatisticsData'
import StatisticsGrid from '@/views/dashboards/statistics/StatisticsGrid'
import { getInventorySummary } from '@/views/reports/ReportsData'
import { formatCentavos } from '@/views/reports/ReportsFormat'
import { fruitProducts } from '../products/FruitProductsData'
import { getProductCount, type Category } from './CategoriesData'

export default function CategoriesSummary({ categories }: { categories: Category[] }) {
  const summary = withMockStatisticsHistory([
    {
      label: 'Total categories',
      description: 'All categories, including inactive ones.',
      value: categories.length,
      icon: Tag01Icon
    },
    {
      label: 'Total products',
      description: 'Products assigned to these categories.',
      value: categories.reduce((total, category) => total + getProductCount(category.name), 0),
      icon: PackageIcon
    },
    {
      label: 'Stock value',
      description: 'Total value of all units on hand at catalog prices.',
      value: getInventorySummary(fruitProducts).inventoryValueCentavos,
      formatValue: formatCentavos,
      icon: Money01Icon
    },
    {
      label: 'Active',
      description: 'Categories marked active.',
      value: categories.filter(category => category.status === 'Active').length,
      icon: CheckmarkCircle02Icon
    },
    {
      label: 'Inactive',
      description: 'Categories marked inactive.',
      value: categories.filter(category => category.status === 'Inactive').length,
      icon: CancelCircleIcon,
      trend: 'down'
    }
  ])

  return <StatisticsGrid label='Category summary' statistics={summary} className='sm:grid-cols-2 xl:grid-cols-5' />
}
