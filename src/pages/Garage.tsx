import { useState } from 'react'
import { Link } from 'react-router-dom'
import { LargeTitle, SectionLabel } from '../components/Chrome'
import { Icon, Tile } from '../components/Icon'
import { CarPicker } from '../components/CarPicker'
import { carLabel, useApp } from '../context/AppState'
import { company, services } from '../data/config'
import { oilStatus, toISODate, warrantyDaysLeft, type GarageData } from '../lib/garage'
import { complaintMessage, waLink } from '../lib/whatsapp'

function num(v: string): number | null {
  const n = Number(v.replace(/[^\d]/g, ''))
  return v.trim() === '' || Number.isNaN(n) ? null : n
}

export default function Garage() {
  const { car, garage, setGarage } = useApp()
  const [today] = useState(() => new Date())
  const [picking, setPicking] = useState(false)
  const [complaining, setComplaining] = useState(false)
  const [complaint, setComplaint] = useState('')
  const [svcDate, setSvcDate] = useState(() => toISODate(today))
  const [svcType, setSvcType] = useState(services[0].name)

  const label = carLabel(car)
  const oil = oilStatus(garage)
  const warranty = warrantyDaysLeft(garage.lastServiceDate, company.warrantyDays, today)
  const set = (patch: Partial<GarageData>) => setGarage({ ...garage, ...patch })

  function logService() {
    if (!svcDate) return
    const history = [{ date: svcDate, type: svcType }, ...garage.history].slice(0, 30)
    const latest = history.reduce((a, b) => (b.date > a.date ? b : a))
    set({ history, lastServiceDate: latest.date, lastServiceType: latest.type })
  }

  function removeService(i: number) {
    const history = garage.history.filter((_, j) => j !== i)
    const latest = history.length ? history.reduce((a, b) => (b.date > a.date ? b : a)) : null
    set({ history, lastServiceDate: latest?.date ?? null, lastServiceType: latest?.type ?? null })
  }

  if (!car) {
    return (
      <>
        <LargeTitle title="كراجي" />
        <main className="page">
          <div className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, textAlign: 'center' }}>
            <Tile name="car" bg="var(--blue)" size={64} radius={20} iconSize={30} />
            <h2 style={{ fontSize: 20 }}>ضيف سيارتك</h2>
            <p className="muted" style={{ lineHeight: 1.7 }}>نذكّرك بموعد الزيت، ونحسبلك ضمان آخر صيانة، ونطلعلك القطع اللي تركب على سيارتك.</p>
            <button type="button" className="btn btn--primary" onClick={() => setPicking(true)}>
              <Icon name="plus" size={18} color="#fff" stroke={2.4} />
              ضيف سيارة
            </button>
          </div>
          <p className="muted" style={{ fontSize: 12, textAlign: 'center' }}>المعلومات تنحفظ على موبايلك بس.</p>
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
            <Icon name="car" size={20} color="var(--blue)" stroke={2} />
          </button>
        }
      />
      <main className="page">
        <div className="hero hero--navy" style={{ gap: 12 }}>
          <svg className="hero__deco" width="160" height="160" viewBox="0 0 24 24" aria-hidden="true" style={{ left: -24, bottom: -40, opacity: 0.12 }} fill="none" stroke="#fff" strokeWidth="1.4">
            <path d="M5 15l1.5-5A2 2 0 0 1 8.4 8.5h7.2a2 2 0 0 1 1.9 1.5L19 15M4.5 14.5h15A1.5 1.5 0 0 1 21 16v1.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5V16a1.5 1.5 0 0 1 1.5-1.5z" />
          </svg>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: 21, fontWeight: 700 }}>{label}</span>
            <span style={{ fontSize: 12.5, opacity: 0.8 }}>
              {garage.lastServiceDate ? `آخر صيانة ${garage.lastServiceDate} · ${garage.lastServiceType}` : 'ما مسجلة أي صيانة بعد'}
            </span>
          </div>
          <div className="stat-grid">
            <span className="stat">
              <small>العداد</small>
              <b>{garage.currentKm != null ? `${garage.currentKm.toLocaleString('en-US')} كم` : '—'}</b>
            </span>
            <span className="stat">
              <small>الضمان</small>
              <b>{warranty == null ? '—' : warranty > 0 ? `فعّال · ${warranty} يوم` : 'منتهي'}</b>
            </span>
          </div>
        </div>

        <SectionLabel>الزيت</SectionLabel>
        <div className="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Tile name="drop" bg="var(--orange)" />
            <span className="row__text" style={{ padding: 0 }}>
              <span className="row__title">{!oil ? 'سجّل العداد حتى نحسبلك' : oil.due ? 'وكت تبديل الزيت' : `باقي ${oil.remainingKm.toLocaleString('en-US')} كم`}</span>
              <span className="row__sub">حسب نوع الدهن اللي تستخدمه</span>
            </span>
            {oil && (
              <Link to="/booking?service=oil" className="pill pill--blue">
                احجز
              </Link>
            )}
          </div>
          {oil && (
            <div className="progress">
              <span style={{ width: `${Math.round(oil.used * 100)}%`, background: oil.due ? 'var(--red)' : 'var(--orange)' }} />
            </div>
          )}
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
              <input className="input input--flat" inputMode="numeric" value={garage.oilIntervalKm ?? ''} onChange={(e) => set({ oilIntervalKm: num(e.target.value) })} placeholder="مثلاً 5000" />
            </label>
          </div>
        </div>

        <SectionLabel>الضمان والشكاوي</SectionLabel>
        <div className="list">
          <button type="button" className="row" onClick={() => setComplaining(true)}>
            <Tile name="shield" bg="var(--green)" size={34} radius={9} iconSize={18} />
            <span className="row__body">
              <span className="row__text">
                <span className="row__title">عندي مشكلة بعد الصيانة</span>
                <span className="row__sub">ضمان {company.warrantyDays} يوم على الشغل والقطع</span>
              </span>
              <Icon name="fwd" size={18} color="#B5B5BC" stroke={2.4} />
            </span>
          </button>
        </div>

        <SectionLabel>سجل الصيانة</SectionLabel>
        <div className="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="log-grid">
            <label className="field">
              <span className="field__label">التاريخ</span>
              <input type="date" className="input input--flat" value={svcDate} max={toISODate(today)} onChange={(e) => setSvcDate(e.target.value)} />
            </label>
            <label className="field">
              <span className="field__label">الخدمة</span>
              <select className="input input--flat" value={svcType} onChange={(e) => setSvcType(e.target.value)}>
                {services.map((s) => (
                  <option key={s.id}>{s.name}</option>
                ))}
              </select>
            </label>
          </div>
          <button type="button" className="btn btn--tinted" style={{ height: 46 }} onClick={logService}>
            سجّل صيانة
          </button>
          {garage.history.length > 0 && (
            <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {garage.history.map((h, i) => (
                <li key={`${h.date}-${i}`} className="kv" style={{ alignItems: 'center' }}>
                  <span>{h.type}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span className="muted">{h.date}</span>
                    <button type="button" className="icon-btn" style={{ width: 32, height: 32, boxShadow: 'none', color: 'var(--sec)' }} aria-label={`حذف ${h.type} ${h.date}`} onClick={() => removeService(i)}>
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
            <Tile name="thermo" bg="var(--teal)" size={34} radius={9} iconSize={18} />
            <span className="row__body"><span className="row__text"><span className="row__title">اكشف على ماي الراديتر</span><span className="row__sub">خصوصاً بالصيف</span></span></span>
          </div>
          <div className="row">
            <Tile name="snow" bg="var(--blue)" size={34} radius={9} iconSize={18} />
            <span className="row__body"><span className="row__text"><span className="row__title">صيانة المكيف قبل الصيف</span><span className="row__sub">فحص وتعبئة</span></span></span>
          </div>
        </div>
        <p className="muted" style={{ fontSize: 12, textAlign: 'center' }}>المعلومات تنحفظ على موبايلك بس.</p>
      </main>

      {picking && <CarPicker onClose={() => setPicking(false)} />}
      {complaining && (
        <div className="sheet-backdrop" role="presentation" onClick={() => setComplaining(false)}>
          <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="complaint-title" onClick={(e) => e.stopPropagation()}>
            <div className="sheet__grabber" />
            <div className="sheet__head">
              <Tile name="shield" bg="var(--green)" size={36} radius={10} iconSize={18} />
              <h2 id="complaint-title">شكوى بعد الصيانة</h2>
              <button type="button" className="icon-btn" aria-label="إغلاق" onClick={() => setComplaining(false)}>
                <Icon name="plus" size={20} stroke={2.2} />
              </button>
            </div>
            <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.7 }}>
              {warranty != null && warranty > 0 ? `صيانتك بعدها بالضمان (باقي ${warranty} يوم). ` : ''}الشكوى توصل لقسم الشكاوي على واتساب ويا معلومات سيارتك.
            </p>
            <label className="field">
              <span className="field__label">شنو المشكلة؟</span>
              <textarea className="input" value={complaint} onChange={(e) => setComplaint(e.target.value)} placeholder="اكتب المشكلة بالتفصيل" />
            </label>
            <a
              className="btn btn--primary"
              aria-disabled={!complaint.trim()}
              style={!complaint.trim() ? { opacity: 0.45, pointerEvents: 'none', boxShadow: 'none' } : undefined}
              href={waLink(company.phones.complaints, complaintMessage(label, garage.lastServiceDate, complaint))}
              target="_blank"
              rel="noreferrer"
              onClick={() => setComplaining(false)}
            >
              <Icon name="chat" size={18} color="#fff" stroke={2.2} />
              دز الشكوى على واتساب
            </a>
          </div>
        </div>
      )}
    </>
  )
}
