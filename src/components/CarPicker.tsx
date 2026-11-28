import { useState } from 'react'
import { brands, models, type Brand } from '../data/config'
import { useApp } from '../context/AppState'
import { Sheet } from './Sheet'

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
    <Sheet title="سيارتي" icon="car" iconBg="var(--blue)" onClose={onClose}>
      <div className="field">
        <span className="field__label" id="brand-label">الماركة</span>
        <div className="segmented" role="radiogroup" aria-labelledby="brand-label">
          {brands.map((b) => (
            <button key={b.id} type="button" role="radio" aria-checked={b.id === brand} className={'segmented__item' + (b.id === brand ? ' is-on' : '')} onClick={() => pickBrand(b.id)}>
              {b.name}
            </button>
          ))}
        </div>
      </div>

      <div className="field">
        <span className="field__label" id="model-label">الموديل</span>
        <div className="chips chips--wrap" role="radiogroup" aria-labelledby="model-label">
          {models[brand].map((m) => (
            <button key={m} type="button" role="radio" aria-checked={m === model} className={'chip' + (m === model ? ' is-on' : '')} onClick={() => setModel(m)}>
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
    </Sheet>
  )
}
