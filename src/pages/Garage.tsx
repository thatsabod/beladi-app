import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Chevron, Gauge, LargeTitle, SectionLabel } from '../components/Chrome'
import { Icon, Tile } from '../components/Icon'
import { CarPicker } from '../components/CarPicker'
import { ComplaintSheet } from '../components/ComplaintSheet'
import { useApp } from '../context/AppState'
import { company, OIL_SERVICE_ID, services } from '../data/config'
import { carLabel } from '../lib/car'
import { addService, formatDate, oilStatus, removeService, toISODate, warrantyDaysLeft, type GarageData } from '../lib/garage'

function num(v: string): number | null {
  const digits = v.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[^\d]/g, '')
  return digits === '' ? null : Math.min(Number(digits), 2_000_000)
}

const fmt = (n: number) => n.toLocaleString('en-US')

export default function Garage() {
  const { car, garage, setGarage } = useApp()
  const [today] = useState(() => new Date())
  const [picking, setPicking] = useState(false)
  const [complaining, setComplaining] = useState(false)
  const [svcDate, setSvcDate] = useState(() => toISODate(today))
  const [svcId, setSvcId] = useState(services[0].id)

  const label = carLabel(car)
  const oil = oilStatus(garage)
  const warranty = warrantyDaysLeft(garage.lastServiceDate, company.warrantyDays, today)
  const set = (patch: Partial<GarageData>) => setGarage({ ...garage, ...patch })
  const kmBackwards = garage.currentKm != null && garage.oilChangedAtKm != null && garage.currentKm < garage.oilChangedAtKm
  const svcName = (id: string) => services.find((s) => s.id === id)?.name ?? id

  if (!car) {
    return (
      <>
        <LargeTitle title="كراجي" />
        <main className="page">
          <div className="card empty">
            <Tile name="car" bg="var(--blue)" size={64} radius={20} iconSize={30} />
            <h2>ضيف سيارتك</h2>
            <p className="muted">نذكّرك بموعد الزيت، ونحسبلك ضمان آخر صيانة، ونطلعلك القطع اللي تركب على سيارتك.</p>
            <button type="button" className="btn btn--primary" onClick={() => setPicking(true)}>
              <Icon name="plus" size={18} color="#fff" stroke={2.4} />
              ضيف سيارة
            </button>
          </div>
          <p className="footnote">المعلومات تنحفظ على موبايلك بس.</p>
        </main>
        {picking && <CarPicker onClose={() => setPicking(false)} />}
      </>
    )
  }

  return (
    <>
      <LargeTitle
        title="كراجي"
        trailing={
          <button type="button" className="icon-btn" aria-label="تعديل السيارة" onClick={() => setPicking(true)}>
            <Icon name="car" size={20} color="var(--accent-text)" stroke={2} />
          </button>
        }
      />
      <main className="page">
        <div className="hero hero--navy" style={{ gap: 12 }}>
          <svg className="hero__deco" width="160" height="160" viewBox="0 0 24 24" aria-hidden="true" style={{ left: -24, bottom: -40, opacity: 0.12 }} fill="none" stroke="#fff" strokeWidth="1.4">
            <path d="M5 15l1.5-5A2 2 0 0 1 8.4 8.5h7.2a2 2 0 0 1 1.9 1.5L19 15M4.5 14.5h15A1.5 1.5 0 0 1 21 16v1.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5V16a1.5 1.5 0 0 1 1.5-1.5z" />
          </svg>
          <div className="hero__title-block">
            <span className="hero__car">{label}</span>
            <span className="hero__meta">
              {garage.lastServiceDate ? `آخر صيانة ${formatDate(garage.lastServiceDate)} · ${garage.lastServiceType}` : 'ما مسجلة أي صيانة بعد'}
            </span>
          </div>
          <div className="stat-grid">
            <span className="stat">
              <small>العداد</small>
              <b>{garage.currentKm != null ? `${fmt(garage.currentKm)} كم` : '—'}</b>
            </span>
            <span className="stat">
              <small>الضمان</small>
              <b>{warranty == null ? '—' : warranty > 0 ? `فعّال · ${warranty} يوم` : 'منتهي'}</b>
            </span>
          </div>
        </div>

        <SectionLabel>الزيت</SectionLabel>
        <div className="card stack">
          <div className="hstack">
            {oil ? (
              <Gauge value={oil.used} color={oil.due ? 'var(--red)' : 'var(--orange)'} size={72}>
                <b>{Math.round(oil.used * 100)}%</b>
                <small>مستهلك</small>
              </Gauge>
            ) : (
              <Tile name="drop" bg="var(--orange)" size={46} radius={14} iconSize={22} />
            )}
            <span className="row__text" style={{ padding: 0 }}>
              <span className="row__title" style={{ fontFamily: 'var(--font-display)', fontSize: 17 }}>
                {kmBackwards ? 'صحّح أرقام العداد' : !oil ? 'سجّل العداد حتى نحسبلك' : oil.due ? 'وكت تبديل الزيت' : `باقي ${fmt(oil.remainingKm)} كم`}
              </span>
              <span className="row__sub">{oil?.due ? `فات موعده بـ ${fmt(-oil.remainingKm)} كم` : 'حسب نوع الدهن اللي تستخدمه'}</span>
            </span>
            {oil && (
              <Link to="/booking?service=oil" className="pill pill--blue">
                احجز
              </Link>
            )}
          </div>
          <div className="km-grid">
            <label className="field">
              <span className="field__label">العداد هسه</span>
              <input className="input input--flat" inputMode="numeric" value={garage.currentKm ?? ''} onChange={(e) => set({ currentKm: num(e.target.value) })} placeholder="كم" />
            </label>
            <label className="field">
              <span className="field__label">عند آخر تبديل</span>
              <input className="input input--flat" inputMode="numeric" value={garage.oilChangedAtKm ?? ''} onChange={(e) => set({ oilChangedAtKm: num(e.target.value) })} placeholder="كم" />
            </label>
            <label className="field">
              <span className="field__label">كل كم تبدّل</span>
              <input className="input input--flat" inputMode="numeric" value={garage.oilIntervalKm ?? ''} onChange={(e) => set({ oilIntervalKm: num(e.target.value) || null })} placeholder="مثلاً 5000" />
            </label>
          </div>
          {kmBackwards && <p className="notice notice--warn">العداد هسه أقل من عداد آخر تبديل. تأكد من الأرقام.</p>}
        </div>

        <SectionLabel>الضمان والشكاوي</SectionLabel>
        <div className="list">
          <button type="button" className="row" onClick={() => setComplaining(true)}>
            <Tile name="shield" bg="var(--green)" size={40} radius={12} iconSize={20} />
            <span className="row__body">
              <span className="row__text">
                <span className="row__title">عندي مشكلة بعد الصيانة</span>
                <span className="row__sub">ضمان {company.warrantyDays} يوم على الشغل والقطع</span>
              </span>
              <Chevron />
            </span>
          </button>
        </div>

        <SectionLabel>سجل الصيانة</SectionLabel>
        <div className="card stack">
          <div className="log-grid">
            <label className="field">
              <span className="field__label">التاريخ</span>
              <input type="date" className="input input--flat" value={svcDate} max={toISODate(today)} onChange={(e) => setSvcDate(e.target.value)} />
            </label>
            <label className="field">
              <span className="field__label">الخدمة</span>
              <select className="input input--flat" value={svcId} onChange={(e) => setSvcId(e.target.value)}>
                {services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <button
            type="button"
            className="btn btn--tinted"
            style={{ height: 46 }}
            disabled={!svcDate}
            onClick={() => setGarage(addService(garage, { date: svcDate, type: svcName(svcId) }, svcId === OIL_SERVICE_ID))}
          >
            سجّل صيانة
          </button>
          {svcId === OIL_SERVICE_ID && garage.currentKm != null && <p className="footnote" style={{ textAlign: 'start' }}>تسجيل الزيت يصفّر عداد الزيت على {fmt(garage.currentKm)} كم.</p>}
          {garage.history.length > 0 && (
            <ul className="history">
              {garage.history.map((h, i) => (
                <li key={`${h.date}-${h.type}`} className="kv">
                  <span>{h.type}</span>
                  <span className="hstack" style={{ gap: 6 }}>
                    <span className="muted">{formatDate(h.date)}</span>
                    <button type="button" className="icon-btn icon-btn--plain" aria-label={`حذف ${h.type} ${formatDate(h.date)}`} onClick={() => setGarage(removeService(garage, i))}>
                      <Icon name="trash" size={16} stroke={2} />
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <SectionLabel>نصايح بلادي</SectionLabel>
        <div className="list">
          <div className="row">
            <Tile name="thermo" bg="var(--teal)" size={40} radius={12} iconSize={20} />
            <span className="row__body"><span className="row__text"><span className="row__title">اكشف على ماي الراديتر</span><span className="row__sub">خصوصاً بالصيف</span></span></span>
          </div>
          <div className="row">
            <Tile name="snow" bg="var(--blue)" size={40} radius={12} iconSize={20} />
            <span className="row__body"><span className="row__text"><span className="row__title">صيانة المكيف قبل الصيف</span><span className="row__sub">فحص وتعبئة</span></span></span>
          </div>
        </div>
        <p className="footnote">المعلومات تنحفظ على موبايلك بس.</p>
      </main>

      {picking && <CarPicker onClose={() => setPicking(false)} />}
      {complaining && <ComplaintSheet car={label} lastServiceDate={garage.lastServiceDate} warrantyLeft={warranty} onClose={() => setComplaining(false)} />}
    </>
  )
}
