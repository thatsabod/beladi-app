import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Chevron, Gauge, Logo } from '../components/Chrome'
import { Icon, Tile } from '../components/Icon'
import { CarPicker } from '../components/CarPicker'
import { useApp } from '../context/AppState'
import { offers, type IconName } from '../data/config'
import { carLabel } from '../lib/car'
import { oilStatus } from '../lib/garage'

const QUICK: { to: string; icon: IconName; bg: string; label: string }[] = [
  { to: '/booking', icon: 'cal', bg: 'var(--blue)', label: 'احجز موعد' },
  { to: '/parts', icon: 'gear', bg: 'var(--orange)', label: 'قطع غيار' },
  { to: '/offers', icon: 'tag', bg: 'var(--red)', label: 'العروض' },
  { to: '/branches', icon: 'pin', bg: 'var(--green)', label: 'الفروع' },
]

function greeting(h: number): string {
  if (h < 12) return 'صباح الخير'
  if (h < 18) return 'هلا بيك'
  return 'مساء الخير'
}

// Highlighted offer first; slides alternate navy / red.
const slides = [...offers].sort((a, b) => Number(!!b.highlight) - Number(!!a.highlight))

export default function Home() {
  const { car, garage } = useApp()
  const [picking, setPicking] = useState(false)
  const [hello] = useState(() => greeting(new Date().getHours()))
  const [slide, setSlide] = useState(0)
  const track = useRef<HTMLDivElement>(null)
  const oil = oilStatus(garage)
  const label = carLabel(car)

  function onScroll() {
    const el = track.current
    if (!el) return
    // In RTL scrollLeft runs 0 → negative; one slide ≈ clientWidth - 24 (peek) + 12 (gap).
    const i = Math.min(slides.length - 1, Math.round(Math.abs(el.scrollLeft) / (el.clientWidth - 12)))
    if (i !== slide) setSlide(i)
  }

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
          <Link to="/garage" className="icon-btn icon-btn--accent" aria-label="كراجي">
            <Icon name="user" size={20} stroke={1.9} />
          </Link>
        </div>
      </div>

      <header className="large-title" style={{ paddingTop: 16 }}>
        <h1>{hello}</h1>
        <p className="large-title__sub">{label ? `شنو تحتاج لـ ${label} اليوم؟` : 'شنو تحتاج لسيارتك اليوم؟'}</p>
      </header>

      <main className="page">
        <section aria-label="العروض">
          <div className="carousel" ref={track} onScroll={onScroll}>
            {slides.map((o, i) => (
              <Link key={o.id} to={o.cta.to} className={'hero ' + (i % 2 === 0 ? 'hero--navy' : 'hero--red')}>
                <svg className="hero__deco" width="200" height="200" viewBox="0 0 40 40" aria-hidden="true" style={{ left: -40, top: -34, opacity: 0.12 }}>
                  <polyline points="8,8 32,8 8,32 32,32" fill="none" stroke="#fff" strokeWidth="4" strokeLinejoin="round" />
                </svg>
                <span className={'badge ' + (i === 0 ? 'badge--red' : 'badge--glass')} style={{ alignSelf: 'flex-start' }}>
                  {o.tag}
                </span>
                <span className="hero__big" style={{ fontSize: o.title.length > 16 ? 26 : 36 }}>
                  {o.title}
                </span>
                <span className="hero__text">
                  {o.details}
                  {o.endsOn ? ` · ينتهي ${o.endsOn}` : ''}
                </span>
                <span className="pill pill--glass" style={{ alignSelf: 'flex-start', marginTop: 'auto', height: 40, padding: '0 18px', fontSize: 14 }}>
                  {o.cta.label}
                  <Icon name="fwd" size={16} stroke={2.6} />
                </span>
              </Link>
            ))}
          </div>
          <div className="dots" aria-hidden="true">
            {slides.map((o, i) => (
              <span key={o.id} className={i === slide ? 'is-on' : ''} />
            ))}
          </div>
        </section>

        <nav className="quick" aria-label="اختصارات">
          {QUICK.map((q) => (
            <Link key={q.to} to={q.to} className="quick__item">
              <Tile name={q.icon} bg={q.bg} size={60} radius={18} iconSize={27} />
              {q.label}
            </Link>
          ))}
        </nav>

        {car ? (
          <Link to="/garage" className="card row" style={{ minHeight: 92 }}>
            {oil ? (
              <Gauge value={oil.used} color={oil.due ? 'var(--red)' : 'var(--orange)'} size={62}>
                <b>{Math.round(oil.used * 100)}%</b>
              </Gauge>
            ) : (
              <Tile name="drop" bg="var(--orange)" size={46} radius={14} iconSize={22} />
            )}
            <span className="row__body">
              <span className="row__text">
                <span className="row__title">{oil ? (oil.due ? 'وكت تبديل الزيت' : 'موعد تبديل الزيت') : 'تابع مواعيد سيارتك'}</span>
                <span className="row__sub">{oil ? (oil.due ? 'فات موعده، احجز هسه' : `باقي ${oil.remainingKm.toLocaleString('en-US')} كم`) : 'سجّل عدادك بكراجي'}</span>
              </span>
              <Chevron />
            </span>
          </Link>
        ) : (
          <button type="button" className="card row" onClick={() => setPicking(true)}>
            <Tile name="car" bg="var(--blue)" size={40} radius={12} iconSize={20} />
            <span className="row__body">
              <span className="row__text">
                <span className="row__title">ضيف سيارتك</span>
                <span className="row__sub">نطلعلك القطع اللي تركب عليها ومواعيد صيانتها</span>
              </span>
              <Chevron />
            </span>
          </button>
        )}

        <Link to="/branches" className="card row">
          <Tile name="phone" bg="var(--green)" size={40} radius={12} iconSize={20} />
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
