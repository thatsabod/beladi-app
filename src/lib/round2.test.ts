import { describe, expect, it } from 'vitest'
import { arabicIncludes, normalizeArabic } from './text'
import { addService, emptyGarage, filterParts, formatDate, removeService, sanitizeGarage } from './garage'
import { carLabel, isValidCar } from './car'
import { parts } from '../data/config'

describe('Arabic search normalisation', () => {
  it('folds alef/hamza, taa marbuta, alef maqsura and diacritics', () => {
    expect(normalizeArabic('إطار')).toBe(normalizeArabic('اطار'))
    expect(normalizeArabic('صيانة')).toBe(normalizeArabic('صيانه'))
    expect(normalizeArabic('كهربائي')).toBe(normalizeArabic('كهربايي'))
    expect(normalizeArabic('فِلْتَر')).toBe('فلتر')
    expect(normalizeArabic('  فلتر   دهن ')).toBe('فلتر دهن')
  })
  it('treats an empty query as a match', () => {
    expect(arabicIncludes('فلتر دهن', '   ')).toBe(true)
  })
  it('finds catalogue parts regardless of spelling variant', () => {
    expect(filterParts(parts, null, 'all', 'فِلتر').length).toBe(3)
    expect(filterParts(parts, null, 'all', 'نص مكينه').map((p) => p.id)).toEqual(['half-engine'])
  })
})

describe('stored data validation', () => {
  it('accepts only well-formed cars', () => {
    expect(isValidCar({ brand: 'saipa', model: 'تيبا', year: '' })).toBe(true)
    expect(isValidCar({ brand: 'toyota', model: 'x' })).toBe(false)
    expect(isValidCar({ brand: 'baic', model: '' })).toBe(false)
    expect(isValidCar('garbage')).toBe(false)
    expect(isValidCar(null)).toBe(false)
  })
  it('labels a car without an empty year', () => {
    expect(carLabel({ brand: 'baic', model: 'X7', year: '' })).toBe('بايك X7')
  })
  it('rebuilds garage data and drops malformed fields', () => {
    const g = sanitizeGarage({
      currentKm: -5,
      oilChangedAtKm: 1000.6,
      oilIntervalKm: 0,
      history: [{ date: '2026-11-01', type: 'زيت + فحص' }, { date: 'bad', type: 'x' }, null, { date: '2026-11-10', type: 'التعليق' }],
    })
    expect(g.currentKm).toBeNull()
    expect(g.oilChangedAtKm).toBe(1001)
    expect(g.oilIntervalKm).toBeNull()
    expect(g.history).toHaveLength(2)
    expect(g.lastServiceDate).toBe('2026-11-10')
    expect(sanitizeGarage('nope')).toEqual(emptyGarage)
  })
})

describe('service log', () => {
  const base = { ...emptyGarage, currentKm: 50000, oilChangedAtKm: 45000, oilIntervalKm: 5000, history: [] }

  it('adds newest-first, ignores exact duplicates and syncs lastService', () => {
    let g = addService(base, { date: '2026-11-01', type: 'التعليق' }, false)
    g = addService(g, { date: '2026-11-20', type: 'المكيف' }, false)
    g = addService(g, { date: '2026-11-20', type: 'المكيف' }, false)
    expect(g.history.map((h) => h.date)).toEqual(['2026-11-20', '2026-11-01'])
    expect(g.lastServiceType).toBe('المكيف')
  })

  it('restarts the oil counter only for the latest oil service', () => {
    const g = addService(base, { date: '2026-11-25', type: 'زيت + فحص' }, true)
    expect(g.oilChangedAtKm).toBe(50000)
    const older = addService({ ...g, oilChangedAtKm: 50000 }, { date: '2026-10-01', type: 'زيت + فحص' }, true)
    expect(older.oilChangedAtKm).toBe(50000)
    expect(older.lastServiceDate).toBe('2026-11-25')
  })

  it('leaves the oil counter alone when the odometer is unknown', () => {
    const g = addService({ ...base, currentKm: null }, { date: '2026-11-25', type: 'زيت + فحص' }, true)
    expect(g.oilChangedAtKm).toBe(45000)
  })

  it('rejects invalid dates and recomputes after removal', () => {
    expect(addService(base, { date: '', type: 'x' }, false)).toBe(base)
    let g = addService(base, { date: '2026-11-01', type: 'أ' }, false)
    g = addService(g, { date: '2026-11-05', type: 'ب' }, false)
    g = removeService(g, 0)
    expect(g.lastServiceType).toBe('أ')
    expect(removeService(g, 0).lastServiceDate).toBeNull()
  })
})

describe('date display', () => {
  it('uses Iraqi month names with Latin digits', () => {
    expect(formatDate('2026-11-20')).toBe('20 تشرين الثاني 2026')
    expect(formatDate('nope')).toBe('nope')
  })
})
