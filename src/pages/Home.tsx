import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Chevron, Logo } from '../components/Chrome'
import { Icon, Tile } from '../components/Icon'
import { CarPicker } from '../components/CarPicker'
import { useApp } from '../context/AppState'
import { carLabel } from '../lib/car'
import { offers, type IconName } from '../data/config'
import { oilStatus } from '../lib/garage'

const QUICK: { to: string; icon: IconName; bg: string; label: string }[] = [
  { to: '/booking', icon: 'cal', bg: 'var(--blue)', label: 'احجز موعد' },
  { to: '/parts', icon: 'gear', bg: 'var(--orange)', label: 'قطع غيار' },
  { to: '/offers', icon: 'tag', bg: 'var(--red)', label: 'العروض' },
  { to: '/branches', icon: 'pin', bg: 'var(--green)', label: 'الفروع' },
]

export default function Home() {
  const { car, garage } = useApp()
  const [picking, setPicking] = useState(false)
  const hero = offers.find((o) => o.highlight) ?? offers[0]
  const oil = oilStatus(garage)
  const label = carLabel(car)

  return (
    <>
      <div className="home-top">
        <div className="home-brand">
          <Logo />
          <span>
            <b>بلادي</b>
            <small>خدمات ما بعد البيع</small>
          </span>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Link to="/offers" className="icon-btn" aria-label="العروض">
            <Icon name="tag" size={20} stroke={1.9} />
          </Link>
          <Link to="/garage" className="icon-btn" style={{ background: 'var(--blue)', color: '#fff' }} aria-label="كراجي">
            <Icon name="user" size={20} stroke={1.9} />
          </Link>
        </div>
      </div>

      <header className="large-title" style={{ paddingTop: 14 }}>
        <h1>هلا بيك</h1>
        <p className="large-title__sub">شنو تحتاج لسيارتك اليوم؟</p>
      </header>

      <main className="page">
        <Link to={hero.cta.to} className="hero hero--navy">
          <svg className="hero__deco" width="190" height="190" viewBox="0 0 40 40" aria-hidden="true" style={{ left: -36, top: -30, opacity: 0.14 }}>
            <polyline points="8,8 32,8 8,32 32,32" fill="none" stroke="#fff" strokeWidth="4" strokeLinejoin="round" />
          </svg>
          <span className="badge" style={{ alignSelf: 'flex-start', background: 'var(--red)' }}>{hero.tag}</span>
          <span style={{ fontSize: 34, fontWeight: 700, lineHeight: 1.2 }}>{hero.title}</span>
          <span style={{ fontSize: 13.5, opacity: 0.85 }}>
            {hero.details}
            {hero.endsOn ? ` · ينتهي ${hero.endsOn}` : ''}
          </span>
          <span className="pill pill--white" style={{ alignSelf: 'flex-start', marginTop: 8, height: 40, padding: '0 18px', fontSize: 14, color: 'var(--navy)' }}>
            {hero.cta.label}
          </span>
        </Link>

        <nav className="quick" aria-label="اختصارات">
          {QUICK.map((q) => (
            <Link key={q.to} to={q.to} className="quick__item">
              <Tile name={q.icon} bg={q.bg} size={58} radius={18} iconSize={26} />
              {q.label}
            </Link>
          ))}
        </nav>

        {car ? (
          <Link to="/garage" className="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <Tile name="drop" bg="var(--orange)" />
              <span className="row__text" style={{ padding: 0 }}>
                <span className="row__title">
                  {oil ? (oil.due ? 'وكت تبديل الزيت' : 'موعد تبديل الزيت') : 'تابع مواعيد سيارتك'}
                </span>
                <span className="row__sub">
                  {label}
                  {oil ? (oil.due ? ' · فات موعده' : ` · باقي ${oil.remainingKm.toLocaleString('en-US')} كم`) : ' · سجّل عدادك بكراجي'}
                </span>
              </span>
              <Chevron />
            </div>
            {oil && (
              <div className="progress">
                <span style={{ width: `${Math.round(oil.used * 100)}%`, background: oil.due ? 'var(--red)' : 'var(--orange)' }} />
              </div>
            )}
          </Link>
        ) : (
          <button type="button" className="card row" onClick={() => setPicking(true)}>
            <Tile name="car" bg="var(--blue)" size={34} radius={9} iconSize={18} />
            <span className="row__body">
              <span className="row__text">
                <span className="row__title">ضيف سيارتك</span>
                <span className="row__sub">حتى نطلعلك القطع اللي تركب عليها ومواعيد صيانتها</span>
              </span>
              <Chevron />
            </span>
          </button>
        )}

        <Link to="/branches" className="card row">
          <Tile name="phone" bg="var(--green)" size={34} radius={9} iconSize={18} />
          <span className="row__body">
            <span className="row__text">
              <span className="row__title">اتصل بينا</span>
              <span className="row__sub">الصيانة · القطع · الاستفسار</span>
            </span>
            <Chevron />
          </span>
        </Link>
      </main>
      {picking && <CarPicker onClose={() => setPicking(false)} />}
    </>
  )
}
