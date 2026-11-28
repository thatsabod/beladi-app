import { brands, models, type Brand } from '../data/config'
import type { MyCar } from './garage'

export function brandName(b: Brand): string {
  return brands.find((x) => x.id === b)?.name ?? b
}

export function carLabel(car: MyCar | null): string | null {
  if (!car) return null
  return [brandName(car.brand), car.model, car.year].filter(Boolean).join(' ')
}

/** Guards against corrupted or outdated localStorage data. */
export function isValidCar(v: unknown): v is MyCar {
  if (!v || typeof v !== 'object') return false
  const c = v as Record<string, unknown>
  return (
    typeof c.brand === 'string' &&
    c.brand in models &&
    typeof c.model === 'string' &&
    c.model.length > 0 &&
    (c.year === undefined || typeof c.year === 'string')
  )
}
