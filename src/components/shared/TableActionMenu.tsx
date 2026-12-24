import { useRef } from 'react'
import { MoreHorizontalSquare01Icon } from '@hugeicons/core-free-icons'
import type { IconSvgElement } from '@hugeicons/react'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { HugeiconsIcon } from '@/components/ui/hugeicons'

type TableAction = {
  label: string
  icon: IconSvgElement
  destructive?: boolean
  onSelect: (trigger: HTMLButtonElement) => void
}

export default function TableActionMenu({ label, actions }: { label: string; actions: TableAction[] }) {
  const trigger = useRef<HTMLButtonElement>(null)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        ref={trigger}
        render={<Button type='button' variant='ghost' size='icon' className='size-11' tooltip='' />}
        aria-label={label}
      >
        <HugeiconsIcon icon={MoreHorizontalSquare01Icon} className='size-5' aria-hidden='true' />
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-max'>
        {actions.map(action => (
          <DropdownMenuItem
            key={action.label}
            className='min-h-11'
            variant={action.destructive ? 'destructive' : 'default'}
            onClick={() => {
              if (trigger.current) action.onSelect(trigger.current)
            }}
          >
            <HugeiconsIcon icon={action.icon} aria-hidden='true' />
            {action.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
