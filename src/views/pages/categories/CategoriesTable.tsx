import { useMemo, useRef, useState } from 'react'
import type { ColumnDef, FilterFn, SortingState } from '@tanstack/react-table'
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable
} from '@tanstack/react-table'
import {
  Add01Icon,
  ArchiveIcon,
  ArrowDown01Icon,
  ArrowUp01Icon,
  ArrowUpDownIcon,
  Cancel01Icon,
  Edit02Icon,
  MoreHorizontalSquare01Icon,
  Search01Icon
} from '@hugeicons/core-free-icons'
import { toast } from 'sonner'
import { HugeiconsIcon } from '@/components/ui/hugeicons'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { CATEGORY_STATUSES, categoriesSeed, getProductCount, type Category } from './CategoriesData'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog'
import CategoryDialog from './CategoryDialog'
import CategoriesSummary from './CategoriesSummary'
type CategoryDialogState = { mode: 'add' } | { mode: 'edit'; category: Category }

const statusOptions = [
  { value: 'all', label: 'All' },
  ...CATEGORY_STATUSES.map(status => ({ value: status, label: status }))
]

const filterCategories: FilterFn<Category> = (row, _columnId, filterValue) => {
  const query = String(filterValue).trim().toLowerCase()
  if (!query) return true
  return row.original.name.toLowerCase().includes(query) || row.original.description.toLowerCase().includes(query)
}

export default function CategoriesTable() {
  const [categories, setCategories] = useState(() => categoriesSeed)
  const [archivedIds, setArchivedIds] = useState<string[]>([])
  const visibleCategories = useMemo(
    () => categories.filter(category => !archivedIds.includes(category.id)),
    [categories, archivedIds]
  )
  const [categoryDialog, setCategoryDialog] = useState<CategoryDialogState | null>(null)
  const [archivingCategory, setArchivingCategory] = useState<Category | null>(null)
  const addButtonRef = useRef<HTMLButtonElement>(null)
  const actionsButtonRef = useRef<HTMLButtonElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const [globalFilter, setGlobalFilter] = useState('')
  const [sorting, setSorting] = useState<SortingState>([{ id: 'name', desc: false }])
  const columns = useMemo<ColumnDef<Category>[]>(
    () => [
      {
        accessorKey: 'name',
        header: 'Category',
        cell: ({ row }) => <span className='font-medium'>{row.original.name}</span>
      },
      {
        accessorKey: 'description',
        header: 'Description',
        enableSorting: false,
        cell: ({ row }) => (
          <span className='text-muted-foreground block min-w-40 break-words whitespace-normal'>
            {row.original.description}
          </span>
        )
      },
      {
        id: 'count',
        accessorFn: category => getProductCount(category.name),
        header: 'Products',
        enableGlobalFilter: false,
        cell: ({ getValue }) => <span className='tabular-nums'>{getValue<number>()}</span>
      },
      {
        accessorKey: 'status',
        filterFn: 'equals',
        header: 'Status',
        enableSorting: false,
        enableGlobalFilter: false,
        cell: ({ row }) => (
          <Badge variant={row.original.status === 'Active' ? 'success' : 'secondary'}>{row.original.status}</Badge>
        )
      },
      {
        id: 'actions',
        header: 'Actions',
        enableSorting: false,
        enableGlobalFilter: false,
        cell: ({ row }) => (
          <DropdownMenu
            onOpenChange={(open, details) => {
              if (open && details.trigger instanceof HTMLButtonElement) actionsButtonRef.current = details.trigger
            }}
          >
            <DropdownMenuTrigger
              render={<Button type='button' variant='ghost' size='icon' className='size-11' />}
              aria-label={`Actions for ${row.original.name}`}
            >
              <HugeiconsIcon icon={MoreHorizontalSquare01Icon} className='size-5' aria-hidden='true' />
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end'>
              <DropdownMenuItem
                className='min-h-11'
                onClick={() => setCategoryDialog({ mode: 'edit', category: row.original })}
              >
                <HugeiconsIcon icon={Edit02Icon} aria-hidden='true' />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem className='min-h-11' onClick={() => setArchivingCategory(row.original)}>
                <HugeiconsIcon icon={ArchiveIcon} strokeWidth={1.5} aria-hidden='true' />
                Archive
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      }
    ],
    []
  )
  const table = useReactTable({
    data: visibleCategories,
    columns,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: filterCategories,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getRowId: row => row.id,
    enableSortingRemoval: false
  })

  const statusColumn = table.getColumn('status')

  function handleCategoryDialogOpenChange(open: boolean) {
    if (!open) {
      setCategoryDialog(null)
    } else if (!categoryDialog) {
      setCategoryDialog({ mode: 'add' })
    }
  }

  function saveCategory(category: Category) {
    actionsButtonRef.current = addButtonRef.current
    setCategories(current =>
      categoryDialog?.mode === 'edit'
        ? current.map(item => (item.id === category.id ? category : item))
        : [...current, category]
    )
  }

  function archiveCategory() {
    if (!archivingCategory) return
    setArchivedIds(current => [...current, archivingCategory.id])
    actionsButtonRef.current = null
    setArchivingCategory(null)
    toast.success('Category archived.')
    requestAnimationFrame(() => searchInputRef.current?.focus())
  }

  function clearSearch() {
    setGlobalFilter('')
    searchInputRef.current?.focus()
  }

  function resetFilters() {
    statusColumn?.setFilterValue(undefined)
    clearSearch()
  }

  return (
    <div className='min-w-0 space-y-4'>
      <CategoriesSummary categories={visibleCategories} />
      <div className='borderline borderline-surface min-w-0 space-y-4 p-6'>
        <div className='filter-toolbar flex flex-wrap items-center gap-2'>
          <div className='relative w-full min-w-0 sm:max-w-xs'>
            <label htmlFor='category-search' className='sr-only'>
              Search categories
            </label>
            <HugeiconsIcon
              icon={Search01Icon}
              className='text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2'
              aria-hidden='true'
            />
            <Input
              ref={searchInputRef}
              id='category-search'
              type='text'
              inputMode='search'
              autoComplete='off'
              spellCheck={false}
              value={globalFilter}
              onChange={event => setGlobalFilter(event.target.value)}
              placeholder='Search categories'
              maxLength={40}
              className='focus-visible:border-foreground h-11 pr-12 pl-9'
            />
            {globalFilter && (
              <Button
                type='button'
                variant='ghost'
                size='icon'
                onClick={clearSearch}
                aria-label='Clear search'
                className='absolute top-0 right-0 size-11'
              >
                <HugeiconsIcon icon={Cancel01Icon} className='size-4' aria-hidden='true' />
              </Button>
            )}
          </div>
          <Select
            items={statusOptions}
            value={String(statusColumn?.getFilterValue() ?? 'all')}
            onValueChange={value => statusColumn?.setFilterValue(value === 'all' ? undefined : value)}
          >
            <SelectTrigger aria-label='Filter by status' className='data-[size=default]:h-11'>
              <span>Status:</span>
              <SelectValue />
            </SelectTrigger>
            <SelectContent className='borderline' alignItemWithTrigger={false}>
              {statusOptions.map(option => (
                <SelectItem key={option.value} value={option.value} className='min-h-11'>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button type='button' className='h-11' onClick={resetFilters}>
            Reset
          </Button>
          <Dialog open={categoryDialog !== null} onOpenChange={handleCategoryDialogOpenChange}>
            <DialogTrigger render={<Button ref={addButtonRef} className='h-11 w-full sm:ml-auto sm:w-auto' />}>
              <HugeiconsIcon icon={Add01Icon} aria-hidden='true' />
              Add category
            </DialogTrigger>
            {categoryDialog && (
              <CategoryDialog
                key={categoryDialog.mode === 'edit' ? categoryDialog.category.id : 'add'}
                categories={categories}
                category={categoryDialog.mode === 'edit' ? categoryDialog.category : undefined}
                onSaveCategory={saveCategory}
                onClose={() => setCategoryDialog(null)}
                returnFocus={categoryDialog.mode === 'edit' ? actionsButtonRef : addButtonRef}
              />
            )}
          </Dialog>
        </div>
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map(headerGroup => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map(header => {
                  const direction = header.column.getIsSorted()
                  const label = String(header.column.columnDef.header)
                  return (
                    <TableHead
                      key={header.id}
                      className='h-11 p-0'
                      aria-sort={direction === 'asc' ? 'ascending' : direction === 'desc' ? 'descending' : 'none'}
                    >
                      {header.column.getCanSort() ? (
                        <button
                          type='button'
                          onClick={header.column.getToggleSortingHandler()}
                          className='hover:text-foreground focus-visible:ring-ring flex h-11 w-full items-center gap-1.5 px-2 text-left font-medium focus-visible:ring-2 focus-visible:outline-none'
                          aria-label={`Sort by ${label}`}
                        >
                          {label}
                          <HugeiconsIcon
                            icon={
                              direction === 'asc'
                                ? ArrowUp01Icon
                                : direction === 'desc'
                                  ? ArrowDown01Icon
                                  : ArrowUpDownIcon
                            }
                            className='text-muted-foreground size-3.5'
                            aria-hidden='true'
                          />
                        </button>
                      ) : (
                        <span className='flex h-11 items-center px-2 font-medium'>{label}</span>
                      )}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map(row => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map(cell => (
                    <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={table.getAllColumns().length} className='h-32 text-center'>
                  <p>{visibleCategories.length ? 'No categories match your filters.' : 'No categories yet.'}</p>
                  <Button
                    type='button'
                    variant='link'
                    className={visibleCategories.length ? 'h-11' : 'toolbar-action h-11'}
                    onClick={visibleCategories.length ? resetFilters : () => setCategoryDialog({ mode: 'add' })}
                  >
                    {visibleCategories.length ? 'Clear all' : 'Add category'}
                  </Button>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <Dialog open={archivingCategory !== null} onOpenChange={open => !open && setArchivingCategory(null)}>
        {archivingCategory && (
          <DialogContent finalFocus={actionsButtonRef} className='sm:max-w-md [&>[data-slot=dialog-close]]:size-11'>
            <DialogHeader>
              <DialogTitle className='text-xl font-semibold'>Archive category</DialogTitle>
              <DialogDescription>
                Archive {archivingCategory.name}? This hides it from the categories list.
              </DialogDescription>
            </DialogHeader>
            <div className='flex flex-col-reverse gap-2 sm:flex-row sm:justify-end'>
              <Button type='button' variant='outline' className='h-11' onClick={() => setArchivingCategory(null)}>
                Cancel
              </Button>
              <Button type='button' className='h-11' onClick={archiveCategory}>
                Archive
              </Button>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </div>
  )
}
