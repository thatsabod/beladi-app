import type { Brand, Part } from '../data/config'
import { arabicIncludes } from './text'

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

const ISO = /^\d{4}-\d{2}-\d{2}$/
const posInt = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.round(v) : null)

/** Rebuilds GarageData from untrusted storage, dropping anything malformed. */
export function sanitizeGarage(raw: unknown): GarageData {
  if (!raw || typeof raw !== 'object') return { ...emptyGarage, history: [] }
  const r = raw as Record<string, unknown>
  const history = Array.isArray(r.history)
    ? r.history
        .filter((h): h is { date: string; type: string } => !!h && typeof h === 'object' && typeof (h as { date?: unknown }).date === 'string' && ISO.test((h as { date: string }).date) && typeof (h as { type?: unknown }).type === 'string')
        .map((h) => ({ date: h.date, type: h.type }))
        .slice(0, 30)
    : []
  const latest = latestService(history)
  return {
    lastServiceDate: latest?.date ?? null,
    lastServiceType: latest?.type ?? null,
    oilChangedAtKm: posInt(r.oilChangedAtKm),
    currentKm: posInt(r.currentKm),
    oilIntervalKm: posInt(r.oilIntervalKm) || null,
    history,
  }
}

export function latestService(history: GarageData['history']): GarageData['history'][number] | null {
  return history.length ? history.reduce((a, b) => (b.date > a.date ? b : a)) : null
}

/**
 * Adds a service to the history (newest first, no exact duplicates, max 30),
 * keeps lastService* in sync, and — when it is an oil service on the most
 * recent date and the odometer is known — restarts the oil counter.
 */
export function addService(g: GarageData, entry: { date: string; type: string }, isOil: boolean): GarageData {
  if (!ISO.test(entry.date)) return g
  const exists = g.history.some((h) => h.date === entry.date && h.type === entry.type)
  const history = exists ? g.history : [entry, ...g.history].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 30)
  const latest = latestService(history)
  const resetsOil = isOil && g.currentKm != null && latest?.date === entry.date
  return {
    ...g,
    history,
    lastServiceDate: latest?.date ?? null,
    lastServiceType: latest?.type ?? null,
    oilChangedAtKm: resetsOil ? g.currentKm : g.oilChangedAtKm,
  }
}

export function removeService(g: GarageData, index: number): GarageData {
  const history = g.history.filter((_, i) => i !== index)
  const latest = latestService(history)
  return { ...g, history, lastServiceDate: latest?.date ?? null, lastServiceType: latest?.type ?? null }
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
  // Odometer below the last-change reading means a typo: show nothing rather than a wrong estimate.
  if (currentKm < oilChangedAtKm) return null
  const driven = currentKm - oilChangedAtKm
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
  return list.filter(
    (p) => partFits(p, car) && (category === 'all' || p.category === category) && arabicIncludes(p.name, query),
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

/** "2026-11-20" → "20 تشرين الثاني 2026" (Iraqi month names, Latin digits). */
export function formatDate(iso: string): string {
  const d = parseISODate(iso)
  if (!d) return iso
  return new Intl.DateTimeFormat('ar-IQ-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }).format(d)
}
