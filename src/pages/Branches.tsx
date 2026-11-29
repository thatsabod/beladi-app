import { LargeTitle, SectionLabel, Chevron } from '../components/Chrome'
import { Icon, Tile } from '../components/Icon'
import { branches, company } from '../data/config'
import { mapsLink, telLink } from '../lib/whatsapp'

const LINES = [
  { label: 'الصيانة', phone: company.phones.maintenance },
  { label: 'قطع الغيار', phone: company.phones.parts },
  { label: 'الاستفسار', phone: company.phones.inquiry },
]

export default function Branches() {
  return (
    <>
      <LargeTitle title="الفروع" subtitle="العنوان والدوام والرقم لكل فرع" />
      <main className="page">
        {branches.map((b) => (
          <div key={b.id} className="card branch">
            <span className="row__text" style={{ padding: 0 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="branch__name">{b.name}</span>
                {b.main && <span className="badge badge--accent">المركز الرئيسي</span>}
              </span>
              <span className="row__sub" style={{ fontSize: 13.5, lineHeight: 1.6 }}>{b.address ?? 'العنوان: اتصل بينا للتأكد'}</span>
              <span className="row__sub" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <Icon name="clock" size={13} stroke={2.2} />
                {b.hours ?? 'الدوام: اتصل للتأكد'}
              </span>
            </span>
            <a className="round-btn round-btn--green" href={telLink(b.phone ?? company.phones.inquiry)} aria-label={`اتصل بفرع ${b.name}`}>
              <Icon name="phone" size={19} stroke={2} />
            </a>
            {b.mapsQuery && (
              <a className="round-btn round-btn--tint" href={mapsLink(b.mapsQuery)} target="_blank" rel="noreferrer" aria-label={`اتجاهات فرع ${b.name}`}>
                <Icon name="nav" size={19} stroke={2} />
              </a>
            )}
          </div>
        ))}

        <SectionLabel>أرقام المركز الرئيسي</SectionLabel>
        <div className="list">
          {LINES.map((l) => (
            <a key={l.label} className="row" href={telLink(l.phone)}>
              <Tile name="phone" bg="var(--green)" size={40} radius={12} iconSize={20} />
              <span className="row__body">
                <span className="row__text">
                  <span className="row__title">{l.label}</span>
                  <span className="row__sub num" dir="ltr" style={{ textAlign: 'right' }}>{l.phone}</span>
                </span>
                <Chevron />
              </span>
            </a>
          ))}
        </div>
      </main>
    </>
  )
}
