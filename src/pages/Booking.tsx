import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { LargeTitle, Segmented, SectionLabel } from '../components/Chrome'
import { Icon, Tile } from '../components/Icon'
import { CarPicker } from '../components/CarPicker'
import { useApp } from '../context/AppState'
import { branches, company, services, timeSlots } from '../data/config'
import { carLabel } from '../lib/car'
import { nextDays } from '../lib/garage'
import { bookingMessage, bookingRef, waLink } from '../lib/whatsapp'

export default function Booking() {
  const [params] = useSearchParams()
  const { car } = useApp()
  const [days] = useState(() => nextDays(new Date(), 6))

  const [branchId, setBranchId] = useState(branches[0].id)
  const [serviceId, setServiceId] = useState(() => services.find((s) => s.id === params.get('service'))?.id ?? services[0].id)
  const [dayIdx, setDayIdx] = useState(0)
  const [slot, setSlot] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [notes, setNotes] = useState('')
  const [picking, setPicking] = useState(false)
  const [sent, setSent] = useState<{ ref: string; link: string } | null>(null)

  const branch = branches.find((b) => b.id === branchId)!
  const service = services.find((s) => s.id === serviceId)!
  const day = days[dayIdx]
  const dayLabel = `${day.name} ${day.num}/${day.date.getMonth() + 1}`
  const label = carLabel(car)
  const ready = Boolean(car && slot)
  const viaMain = !branch.phone
  const ref = slot ? bookingRef(day.date, slot) : ''
  // A real <a href> (not window.open) so iOS home-screen apps hand off to WhatsApp reliably.
  const link = ready
    ? waLink(branch.phone ?? company.phones.maintenance, bookingMessage({ ref, branch: branch.name, car: label!, service: service.name, dayLabel, slot: slot!, name, notes }))
    : ''

  if (sent) {
    return (
      <>
        <LargeTitle title="تم إرسال الطلب" back />
        <main className="page">
          <div className="done">
            <span className="done__badge" aria-hidden="true">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12l5 5 9-10" />
              </svg>
            </span>
            <p className="muted" style={{ fontSize: 15, lineHeight: 1.75 }}>
              انفتح واتساب ويا تفاصيل الحجز. دز الرسالة، وفرع {branch.name} راح يأكدلك الموعد.
            </p>
          </div>
          <div className="list">
            {[
              ['رقم الطلب', sent.ref],
              ['الخدمة', service.name],
              ['الموعد', `${dayLabel} · ${slot}`],
              ['السيارة', label],
              ['الفرع', branch.name],
            ].map(([k, v]) => (
              <div key={k} className="kv">
                <span className="muted">{k}</span>
                <b>{v}</b>
              </div>
            ))}
          </div>
          <a className="btn btn--tinted" href={sent.link} target="_blank" rel="noreferrer">
            <Icon name="chat" size={18} stroke={2.2} />
            افتح واتساب مرة ثانية
          </a>
          <button type="button" className="btn btn--ghost" onClick={() => { setSent(null); setSlot(null) }}>
            حجز جديد
          </button>
          <Link to="/" className="footnote" style={{ color: 'var(--accent-text)', fontSize: 15, padding: 6 }}>
            رجوع للرئيسية
          </Link>
        </main>
      </>
    )
  }

  return (
    <>
      <LargeTitle title="حجز موعد" back subtitle="خمس خطوات وتوصل الشركة على واتساب" />
      <main className="page" style={{ paddingBottom: 136 }}>
        <SectionLabel step={1} done>
          الفرع
        </SectionLabel>
        <Segmented items={branches.map((b) => ({ id: b.id, name: b.name }))} value={branchId} onChange={setBranchId} label="الفرع" />
        {viaMain && <p className="notice">حجوزات فرع {branch.name} توصل لصيانة المركز الرئيسي، وهمه يحولوها للفرع.</p>}

        <SectionLabel step={2} done={!!car}>
          السيارة
        </SectionLabel>
        <button type="button" className="card row" onClick={() => setPicking(true)}>
          <Tile name="car" bg="var(--blue)" size={40} radius={12} iconSize={20} />
          <span className="row__body">
            <span className="row__text">
              <span className="row__title">{label ?? 'اختار سيارتك'}</span>
              {!car && <span className="row__sub">حتى نعرف شنو تحتاج</span>}
            </span>
            <span className="pill pill--tint">{car ? 'تغيير' : 'اختيار'}</span>
          </span>
        </button>

        <SectionLabel step={3} done>
          الخدمة
        </SectionLabel>
        <div className="svc-grid" role="radiogroup" aria-label="الخدمة">
          {services.map((s) => (
            <button key={s.id} type="button" role="radio" aria-checked={s.id === serviceId} className={'svc' + (s.id === serviceId ? ' is-on' : '')} onClick={() => setServiceId(s.id)}>
              <span className="svc__check" aria-hidden="true">
                <Icon name="check" size={12} stroke={3} />
              </span>
              <Tile name={s.icon} bg={s.color} size={38} radius={11} iconSize={19} />
              <span>{s.name}</span>
            </button>
          ))}
        </div>
        <p className="muted" style={{ fontSize: 12.5, padding: '0 6px', marginTop: -6 }}>
          {service.note}
        </p>

        <SectionLabel step={4} done>
          اليوم
        </SectionLabel>
        <div className="chips" role="radiogroup" aria-label="اليوم">
          {days.map((d, i) => (
            <button key={d.num} type="button" role="radio" aria-checked={i === dayIdx} className={'day' + (i === dayIdx ? ' is-on' : '')} onClick={() => setDayIdx(i)}>
              <span>{d.name}</span>
              <b>{d.num}</b>
            </button>
          ))}
        </div>

        <SectionLabel step={5} done={!!slot}>
          الوقت
        </SectionLabel>
        <div className="slot-grid" role="radiogroup" aria-label="الوقت">
          {timeSlots.map((t) => (
            <button key={t} type="button" role="radio" aria-checked={t === slot} className={'slot' + (t === slot ? ' is-on' : '')} onClick={() => setSlot(t)}>
              {t}
            </button>
          ))}
        </div>

        <label className="field">
          <span className="field__label">الاسم (اختياري)</span>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
        </label>
        <label className="field">
          <span className="field__label">ملاحظات (اختياري)</span>
          <textarea className="input" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="مثلاً: صوت بالتعليق من اليمين" />
        </label>
      </main>

      <div className="action-bar">
        <span className="action-bar__summary">{ready ? `${service.name} · ${dayLabel} · ${slot} · فرع ${branch.name}` : !car ? 'اختار سيارتك حتى تكمل' : 'اختار الوقت المناسب'}</span>
        {ready ? (
          <a className="btn btn--primary" href={link} target="_blank" rel="noreferrer" onClick={() => setSent({ ref, link })}>
            <Icon name="chat" size={19} color="#fff" stroke={2.2} />
            أكّد الحجز على واتساب
          </a>
        ) : (
          <button type="button" className="btn btn--primary" disabled>
            <Icon name="chat" size={19} color="#fff" stroke={2.2} />
            أكّد الحجز على واتساب
          </button>
        )}
      </div>
      {picking && <CarPicker onClose={() => setPicking(false)} />}
    </>
  )
}
