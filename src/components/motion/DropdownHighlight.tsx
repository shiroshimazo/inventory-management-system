import { motion, useReducedMotion } from 'motion/react'
import { useId, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { SPRING_LAYOUT } from '@/lib/ease'

export function DropdownHighlight() {
  const marker = useRef<HTMLSpanElement>(null)
  const [item, setItem] = useState<Element | null>(null)
  const id = useId()
  const reduce = useReducedMotion()

  useLayoutEffect(() => {
    const list = marker.current?.parentElement
    if (!list) return

    // Base UI and cmdk expose keyboard and pointer highlights through different attributes.
    const sync = () => {
      const highlighted = list.querySelector(
        '.dropdown-option:is([data-highlighted], [cmdk-item][data-selected="true"])'
      )
      const selected = list.querySelector(
        '.dropdown-option:is([aria-selected="true"], [aria-checked="true"], [aria-current="page"])'
      )
      setItem(highlighted ?? selected)
    }
    const observer = new MutationObserver(sync)
    observer.observe(list, {
      subtree: true,
      childList: true,
      attributeFilter: ['data-highlighted', 'data-selected', 'aria-selected', 'aria-checked', 'aria-current']
    })
    sync()
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <span hidden ref={marker} />
      {item &&
        createPortal(
          <motion.span
            aria-hidden
            layoutId={id}
            transition={reduce ? { duration: 0 } : SPRING_LAYOUT}
            className='sidebar-menu-highlight dark:bg-muted/70 pointer-events-none absolute inset-0 -z-10 rounded-[inherit] corner-squircle bg-white'
          />,
          item
        )}
    </>
  )
}
