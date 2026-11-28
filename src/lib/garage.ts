import type { Brand, Part } from '../data/config'

export interface MyCar {
  brand: Brand
  model: string
  year: string
}

export interface GarageData {
  /** ISO date (yyyy-mm-dd) of the last service at Beladi. */
  lastServiceDate: string | null
  lastServiceType: string | null
  /** Odometer reading at the last oil change, km. */
  oilChangedAtKm: number | null
  /** Current odometer reading, km. */
  currentKm: number | null
  /** Oil change interval chosen by the customer, km. */
  oilIntervalKm: number | null
  history: { date: string; type: string }[]
}

export const emptyGarage: GarageData = {
  lastServiceDate: null,
  lastServiceType: null,
  oilChangedAtKm: null,
  currentKm: null,
  oilIntervalKm: null,
  history: [],
}

export interface OilStatus {
  remainingKm: number
  /** 0..1 share of the interval already driven (clamped). */
  used: number
  due: boolean
}

export function oilStatus(g: GarageData): OilStatus | null {
  const { oilChangedAtKm, currentKm, oilIntervalKm } = g
  if (oilChangedAtKm == null || currentKm == null || !oilIntervalKm || oilIntervalKm <= 0) return null
  const driven = Math.max(0, currentKm - oilChangedAtKm)
  const remainingKm = oilIntervalKm - driven
  return {
    remainingKm,
    used: Math.min(1, driven / oilIntervalKm),
    due: remainingKm <= 0,
  }
}

const DAY = 24 * 60 * 60 * 1000

function parseISODate(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  if (!m) return null
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
}

/** Days of warranty left (0 when expired), or null if no service date. */
export function warrantyDaysLeft(lastServiceDate: string | null, warrantyDays: number, today: Date): number | null {
  if (!lastServiceDate) return null
  const start = parseISODate(lastServiceDate)
  if (!start) return null
  const t = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  const elapsed = Math.round((t.getTime() - start.getTime()) / DAY)
  if (elapsed < 0) return warrantyDays
  return Math.max(0, warrantyDays - elapsed)
}

export function partFits(part: Part, car: MyCar | null): boolean {
  if (part.fits === 'all' || !car) return true
  return part.fits.some((f) => f.brand === car.brand && (!f.model || f.model === car.model))
}

export function filterParts(list: Part[], car: MyCar | null, category: string, query: string): Part[] {
  const q = query.trim()
  return list.filter(
    (p) =>
      partFits(p, car) &&
      (category === 'all' || p.category === category) &&
      (!q || p.name.includes(q)),
  )
}

/** Next N days starting tomorrow, labelled in Arabic. */
export function nextDays(from: Date, count: number): { date: Date; name: string; num: string }[] {
  const names = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']
  const out: { date: Date; name: string; num: string }[] = []
  for (let i = 1; out.length < count; i++) {
    const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + i)
    out.push({ date: d, name: names[d.getDay()], num: String(d.getDate()) })
  }
  return out
}

export function toISODate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
