import { Link } from 'react-router-dom'
import { Chevron, LargeTitle, SectionLabel } from '../components/Chrome'
import { Icon, Tile } from '../components/Icon'
import { offers } from '../data/config'

export default function Offers() {
  const hero = offers.find((o) => o.highlight) ?? offers[0]
  const rest = offers.filter((o) => o !== hero)
  return (
    <>
      <LargeTitle title="العروض" back />
      <main className="page">
        <Link to={hero.cta.to} className="hero hero--red" style={{ minHeight: 210 }}>
          <span className="hero__deco" aria-hidden="true" style={{ left: -60, bottom: -80, width: 220, height: 220, borderRadius: 110, background: 'rgba(255,255,255,.1)' }} />
          <span className="hero__deco" aria-hidden="true" style={{ left: 70, top: -50, width: 120, height: 120, borderRadius: 60, background: 'rgba(255,255,255,.08)' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="badge badge--glass">{hero.tag}</span>
            {hero.endsOn && <span className="hero__kicker">ينتهي {hero.endsOn}</span>}
          </div>
          <span className="hero__big" style={{ marginTop: 6 }}>{hero.title}</span>
          <span className="hero__text" style={{ fontSize: 16, fontWeight: 600, opacity: 1 }}>{hero.details}</span>
          <span className="pill pill--glass" style={{ alignSelf: 'flex-start', marginTop: 'auto', height: 40, padding: '0 18px', fontSize: 14, color: 'var(--red)' }}>
            {hero.cta.label}
            <Icon name="fwd" size={16} stroke={2.6} />
          </span>
        </Link>

        {rest.length > 0 && <SectionLabel>عروض ثانية</SectionLabel>}
        <div className="list">
          {rest.map((o) => (
            <Link key={o.id} to={o.cta.to} className="row">
              <Tile name={o.icon} bg={o.color} size={40} radius={12} iconSize={20} />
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
