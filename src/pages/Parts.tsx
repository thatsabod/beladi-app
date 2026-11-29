import { useMemo, useState } from 'react'
import { LargeTitle } from '../components/Chrome'
import { Icon, Tile } from '../components/Icon'
import { CarPicker } from '../components/CarPicker'
import { useApp } from '../context/AppState'
import { company, partCategories, parts, type IconName, type PartCategory } from '../data/config'
import { carLabel } from '../lib/car'
import { filterParts } from '../lib/garage'
import { partMessage, waLink } from '../lib/whatsapp'

const CATEGORY_LOOK: Record<PartCategory, { icon: IconName; color: string }> = {
  filters: { icon: 'drop', color: 'var(--teal)' },
  engine: { icon: 'gear', color: 'var(--orange)' },
  suspension: { icon: 'susp', color: 'var(--indigo)' },
  electric: { icon: 'bolt', color: 'var(--green)' },
  body: { icon: 'brush', color: 'var(--red)' },
}

export default function Parts() {
  const { car } = useApp()
  const [cat, setCat] = useState('all')
  const [q, setQ] = useState('')
  const [picking, setPicking] = useState(false)
  const label = carLabel(car)
  const list = useMemo(() => filterParts(parts, car, cat, q), [car, cat, q])

  return (
    <>
      <LargeTitle title="قطع الغيار" subtitle="قطع أصلية ومضمونة" />
      <main className="page">
        <label className="search">
          <Icon name="search" size={18} stroke={2.2} />
          <span className="vh">ابحث عن قطعة</span>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="فلتر، بلكات، درايم شفت…" enterKeyHint="search" />
        </label>

        <div className="car-banner">
          <Tile name="car" bg="var(--blue)" size={40} radius={12} iconSize={20} />
          <span className="row__text" style={{ padding: 0 }}>
            <span className="car-banner__hint">{car ? 'قطع تركب على' : 'حتى تشوف القطع اللي تركب على سيارتك'}</span>
            <span className="row__title" style={{ fontFamily: 'var(--font-display)' }}>{label ?? 'اختار سيارتك'}</span>
          </span>
          <button type="button" className="pill pill--blue" onClick={() => setPicking(true)}>
            {car ? 'تغيير' : 'اختيار'}
          </button>
        </div>

        <div className="chips" role="radiogroup" aria-label="نوع القطعة">
          {partCategories.map((c) => (
            <button key={c.id} type="button" role="radio" aria-checked={c.id === cat} className={'chip' + (c.id === cat ? ' is-on' : '')} onClick={() => setCat(c.id)}>
              {c.name}
            </button>
          ))}
        </div>

        {list.length === 0 ? (
          <div className="card empty">
            <Tile name="search" bg="var(--gray)" size={56} radius={18} iconSize={26} />
            <h2>ما لكينا هالقطعة</h2>
            <p className="muted">اسأل قسم القطع مباشرة، يجاوبوك على التوفر والسعر.</p>
            <a className="btn btn--tinted" href={waLink(company.phones.parts, partMessage(q || 'قطعة', label))} target="_blank" rel="noreferrer">
              <Icon name="chat" size={18} stroke={2.2} />
              اسأل على واتساب
            </a>
          </div>
        ) : (
          <ul className="list" style={{ listStyle: 'none', margin: 0, padding: 0 }} aria-label={`${list.length} قطعة`}>
            {list.map((p) => {
              const look = CATEGORY_LOOK[p.category]
              const price = p.price != null ? `${p.price.toLocaleString('en-US')} د.ع` : null
              const status: [string, string, string | null] =
                p.inStock === true
                  ? ['متوفر', 'var(--green)', price ?? 'اسأل عن السعر']
                  : p.inStock === false
                    ? ['خلصان حالياً', 'var(--red)', price]
                    : [price ? 'اسأل عن التوفر' : 'اسأل عن التوفر والسعر', 'var(--orange)', price]
              return (
                <li key={p.id} className="row" style={{ minHeight: 74 }}>
                  <span className="part-thumb" style={{ ['--c' as string]: look.color }}>
                    <Icon name={look.icon} size={22} stroke={2} />
                  </span>
                  <span className="row__body">
                    <span className="row__text">
                      <span className="row__title">{p.name}</span>
                      <span className="row__sub" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span className="dot" style={{ background: status[1] }} />
                        {status[2] ? `${status[0]} · ${status[2]}` : status[0]}
                      </span>
                    </span>
                    {p.inStock === false ? (
                      <a className="pill pill--tint" href={waLink(company.phones.parts, `نبهوني من تتوفر: ${p.name}${label ? `\nالسيارة: ${label}` : ''}`)} target="_blank" rel="noreferrer">
                        نبّهني
                      </a>
                    ) : (
                      <a className="pill pill--green" href={waLink(company.phones.parts, partMessage(p.name, label))} target="_blank" rel="noreferrer" aria-label={`اطلب ${p.name} على واتساب`}>
                        <Icon name="chat" size={14} color="#fff" stroke={2.2} />
                        اطلب
                      </a>
                    )}
                  </span>
                </li>
              )
            })}
          </ul>
        )}
      </main>
      {picking && <CarPicker onClose={() => setPicking(false)} />}
    </>
  )
}
