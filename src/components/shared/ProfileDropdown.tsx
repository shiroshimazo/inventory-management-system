// Next Imports
import { Link } from '@tanstack/react-router'

// Third-party Imports
import { HugeiconsIcon } from '@/components/ui/hugeicons'
import { Logout01Icon, UserIcon } from '@hugeicons/core-free-icons'

// Component Imports
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'

const STATIC_USER = {
  fullName: 'John Doe',
  email: 'john.doe@example.com',
  imageUrl: '/images/avatars/avatar-1.webp',
  initials: 'JD'
}

const ProfileDropdown = () => {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant='ghost'
            size='icon'
            aria-label='Profile menu'
            className='relative rounded-(--radius-button) corner-squircle hover:bg-transparent'
          />
        }
      >
        <Avatar>
          <AvatarImage src={STATIC_USER.imageUrl} alt={STATIC_USER.fullName} />
          <AvatarFallback>{STATIC_USER.initials}</AvatarFallback>
        </Avatar>
        <span className='ring-card absolute right-0 bottom-0 block size-2 rounded-[12px] bg-green-600 ring-2' />
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-60'>
        <DropdownMenuGroup>
          <DropdownMenuLabel className='flex items-center gap-4 px-2 py-2.5 font-normal'>
            <div className='relative'>
              <Avatar className='size-10'>
                <AvatarImage src={STATIC_USER.imageUrl} alt={STATIC_USER.fullName} />
                <AvatarFallback>{STATIC_USER.initials}</AvatarFallback>
              </Avatar>
              <span className='ring-card absolute right-0 bottom-0 block size-2 rounded-[12px] bg-green-600 ring-2' />
            </div>
            <div className='flex flex-1 flex-col items-start'>
              <span className='text-foreground text-base font-semibold'>{STATIC_USER.fullName}</span>
              <span className='text-muted-foreground text-sm'>{STATIC_USER.email}</span>
            </div>
          </DropdownMenuLabel>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <DropdownMenuItem render={<Link to='/pages/user-settings' />}>
            <HugeiconsIcon icon={UserIcon} />
            <span>My Account</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <DropdownMenuItem variant='destructive' render={<Link to='/login' />}>
            <HugeiconsIcon icon={Logout01Icon} />
            <span>Sign out</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default ProfileDropdown
