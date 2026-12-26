// React Imports
import { useEffect, useState } from 'react'

// Third-party Imports
import { HugeiconsIcon } from '@/components/ui/hugeicons'
import { ArrowUp01Icon } from '@hugeicons/core-free-icons'

// Component Imports
import { Button } from '@/components/ui/button'

// Util Imports
import { cn } from '@/lib/utils'

const ScrollToTop = () => {
  // States
  const [showScrollButton, setShowScrollButton] = useState(false)

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }

  useEffect(() => {
    const handleScroll = () => {
      // Show button when scrolled down 320px or more
      setShowScrollButton(window.scrollY > 320)
    }

    window.addEventListener('scroll', handleScroll)
    handleScroll()

    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  return (
    <Button
      size='icon'
      aria-label='Scroll to top'
      className={cn('fixed right-4 bottom-8 z-50 cursor-pointer rounded-(--radius-button) corner-squircle transition-all duration-200', {
        'scale-0': !showScrollButton
      })}
      onClick={scrollToTop}
    >
      <HugeiconsIcon icon={ArrowUp01Icon} />
      <span className='sr-only'>Scroll to top</span>
    </Button>
  )
}

export default ScrollToTop
