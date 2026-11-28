import { useState } from 'react'
import { brands, models, type Brand } from '../data/config'
import { useApp } from '../context/AppState'
import { Icon, Tile } from './Icon'

const YEARS = Array.from({ length: 2026 - 2008 + 1 }, (_, i) => String(2026 - i))

export function CarPicker({ onClose }: { onClose: () => void }) {
  const { car, setCar } = useApp()
  const [brand, setBrand] = useState<Brand>(car?.brand ?? 'peugeot')
  const [model, setModel] = useState(car?.model ?? models[car?.brand ?? 'peugeot'][0])
  const [year, setYear] = useState(car?.year ?? '')

  function pickBrand(b: Brand) {
    setBrand(b)
    setModel(models[b][0])
  }

  return (
    <div className="sheet-backdrop" role="presentation" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="car-picker-title" onClick={(e) => e.stopPropagation()}>
        <div className="sheet__grabber" />
        <div className="sheet__head">
          <Tile name="car" bg="var(--blue)" size={36} radius={10} iconSize={18} />
          <h2 id="car-picker-title">سيارتي</h2>
          <button type="button" className="icon-btn" aria-label="إغلاق" onClick={onClose}>
            <Icon name="plus" size={20} stroke={2.2} />
          </button>
        </div>

        <div className="field">
          <span className="field__label">الماركة</span>
          <div className="segmented">
            {brands.map((b) => (
              <button key={b.id} type="button" className={'segmented__item' + (b.id === brand ? ' is-on' : '')} onClick={() => pickBrand(b.id)}>
                {b.name}
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <span className="field__label">الموديل</span>
          <div className="chips chips--wrap">
            {models[brand].map((m) => (
              <button key={m} type="button" className={'chip' + (m === model ? ' is-on' : '')} onClick={() => setModel(m)}>
                {m}
              </button>
            ))}
          </div>
        </div>

        <label className="field">
          <span className="field__label">سنة الصنع (اختياري)</span>
          <select className="input" value={year} onChange={(e) => setYear(e.target.value)}>
            <option value="">بدون</option>
            {YEARS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          className="btn btn--primary"
          onClick={() => {
            setCar({ brand, model, year })
            onClose()
          }}
        >
          حفظ السيارة
        </button>
        {car && (
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => {
              setCar(null)
              onClose()
            }}
          >
            مسح السيارة
          </button>
        )}
      </div>
    </div>
  )
}
