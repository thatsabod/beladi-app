import { Link } from 'react-router-dom'
import { Chevron, LargeTitle, SectionLabel } from '../components/Chrome'
import { Tile } from '../components/Icon'
import { offers, type IconName } from '../data/config'

const ICONS: IconName[] = ['shield', 'tag', 'gear', 'cal']
const COLORS = ['var(--green)', 'var(--blue)', 'var(--orange)', 'var(--indigo)']

export default function Offers() {
  const hero = offers.find((o) => o.highlight) ?? offers[0]
  const rest = offers.filter((o) => o !== hero)
  return (
    <>
      <LargeTitle title="العروض" back />
      <main className="page">
        <Link to={hero.cta.to} className="hero hero--red">
          <span className="hero__deco" aria-hidden="true" style={{ left: -50, bottom: -70, width: 200, height: 200, borderRadius: 100, background: 'rgba(255,255,255,.1)' }} />
          <span className="hero__deco" aria-hidden="true" style={{ left: 60, top: -40, width: 110, height: 110, borderRadius: 55, background: 'rgba(255,255,255,.08)' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="badge" style={{ background: 'rgba(255,255,255,.2)' }}>{hero.tag}</span>
            {hero.endsOn && <span style={{ fontSize: 12, opacity: 0.9 }}>ينتهي {hero.endsOn}</span>}
          </div>
          <span style={{ fontSize: 36, fontWeight: 700, lineHeight: 1.2, marginTop: 4 }}>{hero.title}</span>
          <span style={{ fontSize: 16, fontWeight: 600 }}>{hero.details}</span>
          <span className="pill pill--white" style={{ alignSelf: 'flex-start', marginTop: 8, height: 40, padding: '0 18px', fontSize: 14, color: 'var(--red)' }}>
            {hero.cta.label}
          </span>
        </Link>

        {rest.length > 0 && <SectionLabel>عروض ثانية</SectionLabel>}
        <div className="list">
          {rest.map((o, i) => (
            <Link key={o.id} to={o.cta.to} className="row">
              <Tile name={ICONS[i % ICONS.length]} bg={COLORS[i % COLORS.length]} size={34} radius={9} iconSize={18} />
              <span className="row__body">
                <span className="row__text">
                  <span className="row__title">{o.title}</span>
                  <span className="row__sub">
                    {o.tag} · {o.details}
                    {o.endsOn ? ` · ينتهي ${o.endsOn}` : ''}
                  </span>
                </span>
                <Chevron />
              </span>
            </Link>
          ))}
        </div>
      </main>
    </>
  )
}
