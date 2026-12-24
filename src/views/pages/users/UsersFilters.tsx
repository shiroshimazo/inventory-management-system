import type { RefObject } from 'react'
import { Button } from '@/components/ui/button'
import { Search01Icon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@/components/ui/hugeicons'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { USER_ROLES, USER_STATUSES } from './UsersData'

export default function UsersFilters({
  search,
  role,
  status,
  onSearchChange,
  onRoleChange,
  onStatusChange,
  onClear,
  searchRef
}: {
  search: string
  role: string
  status: string
  onSearchChange: (value: string) => void
  onRoleChange: (value: string) => void
  onStatusChange: (value: string) => void
  onClear: () => void
  searchRef: RefObject<HTMLInputElement | null>
}) {
  return (
    <>
      <div className='relative w-full min-w-0 sm:max-w-xs'>
        <HugeiconsIcon
          icon={Search01Icon}
          className='text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2'
          aria-hidden='true'
        />
        <Input
          ref={searchRef}
          aria-label='Search users'
          placeholder='Search users'
          value={search}
          onChange={event => onSearchChange(event.target.value)}
          type='search'
          className='focus-visible:border-foreground h-11 pl-9'
        />
      </div>
      {[
        { label: 'Role', value: role, options: USER_ROLES, onChange: onRoleChange },
        { label: 'Status', value: status, options: USER_STATUSES, onChange: onStatusChange }
      ].map(filter => (
        <Select key={filter.label} value={filter.value} onValueChange={value => filter.onChange(value ?? 'all')}>
          <SelectTrigger aria-label={filter.label} className='data-[size=default]:h-11'>
            <span>{filter.label}:</span>
            <SelectValue>{filter.value === 'all' ? 'All' : filter.value}</SelectValue>
          </SelectTrigger>
          <SelectContent filter>
            <SelectItem value='all' className='min-h-11'>
              All
            </SelectItem>
            {filter.options.map(option => (
              <SelectItem key={option} value={option} className='min-h-11'>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ))}
      <Button type='button' className='h-11' onClick={onClear}>
        Reset
      </Button>
    </>
  )
}
