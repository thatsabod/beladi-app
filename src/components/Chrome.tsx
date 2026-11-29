import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { Icon } from './Icon'
import type { IconName } from '../data/config'

const TABS: { to: string; icon: IconName; label: string }[] = [
  { to: '/', icon: 'home', label: 'الرئيسية' },
  { to: '/booking', icon: 'cal', label: 'احجز' },
  { to: '/parts', icon: 'gear', label: 'القطع' },
  { to: '/garage', icon: 'car', label: 'كراجي' },
  { to: '/branches', icon: 'pin', label: 'الفروع' },
]

/** Floating glass tab bar with a pill that springs to the active tab. */
export function TabBar() {
  const { pathname } = useLocation()
  const active = TABS.findIndex((t) => (t.to === '/' ? pathname === '/' : pathname.startsWith(t.to)))
  return (
    <nav className="tabbar" aria-label="التنقل الرئيسي">
      <span
        className="tabbar__pill"
        aria-hidden="true"
        // RTL: the first tab sits on the right, so move left by whole tab widths.
        style={{ transform: `translateX(${-Math.max(active, 0) * 100}%)`, opacity: active < 0 ? 0 : 1 }}
      />
      {TABS.map((t, i) => (
        <NavLink key={t.to} to={t.to} end={t.to === '/'} className={'tab' + (i === active ? ' tab--on' : '')}>
          <Icon name={t.icon} size={23} stroke={i === active ? 2.1 : 1.8} filled={i === active} />
          <span>{t.label}</span>
        </NavLink>
      ))}
    </nav>
  )
}

function BackButton() {
  const nav = useNavigate()
  return (
    <button type="button" className="back" onClick={() => (window.history.length > 1 ? nav(-1) : nav('/'))}>
      <Icon name="back" size={24} stroke={2.4} />
      رجوع
    </button>
  )
}

/** iOS large title; a compact blurred bar fades in once it scrolls out of view. */
export function LargeTitle({ title, back, trailing, subtitle }: { title: string; back?: boolean; trailing?: ReactNode; subtitle?: string }) {
  const sentinel = useRef<HTMLHeadingElement>(null)
  const [compact, setCompact] = useState(false)

  useEffect(() => {
    // Show the compact bar once the large title has scrolled under it (bar height ≈ 52px).
    const onScroll = () => {
      const el = sentinel.current
      if (el) setCompact(el.getBoundingClientRect().bottom < 52)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      <div className={'navbar' + (compact ? ' is-on' : '')} aria-hidden={!compact}>
        <span>{back && compact && <BackButton />}</span>
        <span className="navbar__title">{title}</span>
        <span />
      </div>
      <header className="large-title">
        {back && <BackButton />}
        <div className="large-title__row">
          <h1 ref={sentinel}>{title}</h1>
          {trailing}
        </div>
        {subtitle && <p className="large-title__sub">{subtitle}</p>}
      </header>
    </>
  )
}

export function Logo({ size = 40 }: { size?: number }) {
  return (
    <svg className="logo" width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <rect width="40" height="40" rx="11" fill="#fff" />
      <polygon points="9,9 31,9 9,31" fill="#C8243B" />
      <polygon points="31,9 31,31 9,31" fill="#1F3A8F" />
      <polyline points="11,11 29,11 11,29 29,29" fill="none" stroke="#fff" strokeWidth="3" strokeLinejoin="round" />
    </svg>
  )
}

export function Chevron() {
  return <Icon name="fwd" size={18} color="var(--ter)" stroke={2.4} />
}

/** Section heading; pass `step` to show a numbered (or ticked) booking step. */
export function SectionLabel({ children, step, done }: { children: ReactNode; step?: number; done?: boolean }) {
  return (
    <h2 className="section-label">
      {step != null && (
        <span className={'step' + (done ? ' is-done' : '')} aria-hidden="true">
          {done ? <Icon name="check" size={12} stroke={3} /> : step}
        </span>
      )}
      {children}
    </h2>
  )
}

/** iOS segmented control with a sliding thumb. */
export function Segmented<T extends string>({ items, value, onChange, label }: { items: { id: T; name: string }[]; value: T; onChange: (v: T) => void; label: string }) {
  const idx = Math.max(0, items.findIndex((i) => i.id === value))
  return (
    <div className="segmented" role="radiogroup" aria-label={label}>
      <span className="segmented__thumb" aria-hidden="true" style={{ width: `calc((100% - 6px) / ${items.length})`, transform: `translateX(${-idx * 100}%)` }} />
      {items.map((it) => (
        <button key={it.id} type="button" role="radio" aria-checked={it.id === value} className={'segmented__item' + (it.id === value ? ' is-on' : '')} onClick={() => onChange(it.id)}>
          {it.name}
        </button>
      ))}
    </div>
  )
}

/** Circular progress gauge. `value` 0..1. */
export function Gauge({ value, color, size = 64, children }: { value: number; color: string; size?: number; children?: ReactNode }) {
  const stroke = 7
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const [shown, setShown] = useState(0)
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(Math.min(1, Math.max(0, value))))
    return () => cancelAnimationFrame(id)
  }, [value])
  return (
    <span className="gauge" style={{ width: size, height: size }}>
      <svg width={size} height={size} aria-hidden="true">
        <circle className="gauge__track" cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} />
        <circle className="gauge__value" cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - shown)} />
      </svg>
      <span className="gauge__label">{children}</span>
    </span>
  )
}

export function Skeleton() {
  return (
    <div className="skeleton" aria-hidden="true">
      <span style={{ height: 40, width: '45%' }} />
      <span style={{ height: 150 }} />
      <span style={{ height: 70 }} />
      <span style={{ height: 70 }} />
    </div>
  )
}

export function RowLink({ to, children }: { to: string; children: ReactNode }) {
  return to.startsWith('http') || to.startsWith('tel:') ? (
    <a className="row" href={to} target={to.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
      {children}
    </a>
  ) : (
    <Link className="row" to={to}>
      {children}
    </Link>
  )
}
