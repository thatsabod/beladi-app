import type { ReactNode } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Icon } from './Icon'
import type { IconName } from '../data/config'

const TABS: { to: string; icon: IconName; label: string }[] = [
  { to: '/', icon: 'home', label: 'الرئيسية' },
  { to: '/booking', icon: 'cal', label: 'احجز' },
  { to: '/parts', icon: 'gear', label: 'القطع' },
  { to: '/garage', icon: 'car', label: 'كراجي' },
  { to: '/branches', icon: 'pin', label: 'الفروع' },
]

export function TabBar() {
  return (
    <nav className="tabbar" aria-label="التنقل الرئيسي">
      {TABS.map((t) => (
        <NavLink key={t.to} to={t.to} end={t.to === '/'} className={({ isActive }) => 'tab' + (isActive ? ' tab--on' : '')}>
          <Icon name={t.icon} size={22} stroke={2} />
          <span>{t.label}</span>
        </NavLink>
      ))}
    </nav>
  )
}

export function LargeTitle({ title, back, trailing, subtitle }: { title: string; back?: boolean; trailing?: ReactNode; subtitle?: string }) {
  const nav = useNavigate()
  return (
    <header className="large-title">
      {back && (
        <button type="button" className="back" onClick={() => (window.history.length > 1 ? nav(-1) : nav('/'))}>
          <Icon name="back" size={24} stroke={2.4} />
          رجوع
        </button>
      )}
      <div className="large-title__row">
        <h1>{title}</h1>
        {trailing}
      </div>
      {subtitle && <p className="large-title__sub">{subtitle}</p>}
    </header>
  )
}

export function Logo({ size = 38 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <rect width="40" height="40" rx="11" fill="#fff" />
      <polygon points="9,9 31,9 9,31" fill="#C8243B" />
      <polygon points="31,9 31,31 9,31" fill="#1F3A8F" />
      <polyline points="11,11 29,11 11,29 29,29" fill="none" stroke="#fff" strokeWidth="3" strokeLinejoin="round" />
    </svg>
  )
}

export function Chevron() {
  return <Icon name="fwd" size={18} color="#B5B5BC" stroke={2.4} />
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return <h2 className="section-label">{children}</h2>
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
