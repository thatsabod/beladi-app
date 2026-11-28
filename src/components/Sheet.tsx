import { useEffect, useRef, type ReactNode } from 'react'
import { Icon, Tile } from './Icon'
import type { IconName } from '../data/config'

interface Props {
  title: string
  icon: IconName
  iconBg: string
  onClose: () => void
  children: ReactNode
}

/** iOS-style bottom sheet: Esc / backdrop closes, focus moves in and back, page scroll locked. */
export function Sheet({ title, icon, iconBg, onClose, children }: Props) {
  const panel = useRef<HTMLDivElement>(null)
  const closeRef = useRef(onClose)
  const titleId = `sheet-${icon}-title`

  useEffect(() => {
    closeRef.current = onClose
  }, [onClose])

  // Runs once per open: callers pass inline arrows, so onClose must not be a dependency.
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    panel.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeRef.current()
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
      previous?.focus?.()
    }
  }, [])

  return (
    <div className="sheet-backdrop" role="presentation" onClick={onClose}>
      <div ref={panel} tabIndex={-1} className="sheet" role="dialog" aria-modal="true" aria-labelledby={titleId} onClick={(e) => e.stopPropagation()}>
        <div className="sheet__grabber" />
        <div className="sheet__head">
          <Tile name={icon} bg={iconBg} size={36} radius={10} iconSize={18} />
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="icon-btn icon-btn--close" aria-label="إغلاق" onClick={onClose}>
            <Icon name="plus" size={20} stroke={2.2} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
