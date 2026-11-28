import { describe, expect, it } from 'vitest'
import { bookingMessage, bookingRef, complaintMessage, partMessage, toIntl, waLink } from './whatsapp'
import { emptyGarage, filterParts, nextDays, oilStatus, partFits, toISODate, warrantyDaysLeft } from './garage'
import { parts, type Part } from '../data/config'

describe('whatsapp helpers', () => {
  it('converts Iraqi local numbers to international format', () => {
    expect(toIntl('07906138987')).toBe('9647906138987')
    expect(toIntl('0790 613 8987')).toBe('9647906138987')
    expect(toIntl('+9647700846331')).toBe('9647700846331')
  })

  it('builds an encoded wa.me link', () => {
    const link = waLink('07700846331', 'مرحبا\nفلتر')
    expect(link.startsWith('https://wa.me/9647700846331?text=')).toBe(true)
    expect(decodeURIComponent(link.split('text=')[1])).toBe('مرحبا\nفلتر')
  })

  it('makes a stable booking reference', () => {
    expect(bookingRef(new Date(2026, 10, 29), '9:00')).toBe('BL-2911-0900')
    expect(bookingRef(new Date(2026, 11, 3), '12:00')).toBe('BL-0312-1200')
  })

  it('includes optional fields only when filled', () => {
    const base = { ref: 'BL-1', branch: 'بغداد', car: 'بيجو بارس', service: 'زيت + فحص', dayLabel: 'الأحد 29/11', slot: '9:00', name: '', notes: '  ' }
    const msg = bookingMessage(base)
    expect(msg).toContain('الفرع: بغداد')
    expect(msg).not.toContain('الاسم')
    expect(msg).not.toContain('ملاحظات')
    expect(bookingMessage({ ...base, name: ' علي ' })).toContain('الاسم: علي')
  })

  it('mentions the car in part and complaint messages when known', () => {
    expect(partMessage('فلتر دهن', 'سايبا تيبا')).toContain('السيارة: سايبا تيبا')
    expect(partMessage('فلتر دهن', null)).not.toContain('السيارة')
    expect(complaintMessage(null, null, 'صوت')).toBe('شكوى بعد الصيانة\nالمشكلة: صوت')
  })
})

describe('oil reminder', () => {
  it('returns null until all three numbers are set', () => {
    expect(oilStatus(emptyGarage)).toBeNull()
    expect(oilStatus({ ...emptyGarage, currentKm: 1000, oilChangedAtKm: 0 })).toBeNull()
  })

  it('computes remaining distance and progress', () => {
    const s = oilStatus({ ...emptyGarage, oilChangedAtKm: 10000, currentKm: 13000, oilIntervalKm: 5000 })!
    expect(s.remainingKm).toBe(2000)
    expect(s.used).toBeCloseTo(0.6)
    expect(s.due).toBe(false)
  })

  it('flags overdue and clamps progress', () => {
    const s = oilStatus({ ...emptyGarage, oilChangedAtKm: 10000, currentKm: 16000, oilIntervalKm: 5000 })!
    expect(s.due).toBe(true)
    expect(s.used).toBe(1)
  })

  it('treats an odometer lower than the last change as zero driven', () => {
    const s = oilStatus({ ...emptyGarage, oilChangedAtKm: 10000, currentKm: 9000, oilIntervalKm: 5000 })!
    expect(s.remainingKm).toBe(5000)
  })
})

describe('warranty', () => {
  const today = new Date(2026, 10, 28)
  it('is null without a service date', () => {
    expect(warrantyDaysLeft(null, 30, today)).toBeNull()
    expect(warrantyDaysLeft('bad', 30, today)).toBeNull()
  })
  it('counts down from the service date', () => {
    expect(warrantyDaysLeft('2026-11-28', 30, today)).toBe(30)
    expect(warrantyDaysLeft('2026-11-18', 30, today)).toBe(20)
    expect(warrantyDaysLeft('2026-10-01', 30, today)).toBe(0)
  })
})

describe('parts filter', () => {
  const pars = { brand: 'peugeot' as const, model: 'بارس', year: '2013' }
  const tiba = { brand: 'saipa' as const, model: 'تيبا', year: '' }

  it('matches by brand and optional model', () => {
    const p: Part = { id: 'x', name: 'x', category: 'engine', fits: [{ brand: 'peugeot', model: 'بارس' }], inStock: null, price: null }
    expect(partFits(p, pars)).toBe(true)
    expect(partFits(p, { ...pars, model: '405' })).toBe(false)
    expect(partFits(p, null)).toBe(true)
  })

  it('filters the catalogue by car, category and search text', () => {
    const forTiba = filterParts(parts, tiba, 'all', '')
    expect(forTiba.some((p) => p.id === 'drive-shaft')).toBe(false)
    expect(forTiba.some((p) => p.id === 'fuel-pump')).toBe(true)
    expect(filterParts(parts, pars, 'filters', '').every((p) => p.category === 'filters')).toBe(true)
    expect(filterParts(parts, null, 'all', 'فلتر').length).toBe(3)
  })
})

describe('booking days', () => {
  it('starts tomorrow and labels days in Arabic', () => {
    const d = nextDays(new Date(2026, 10, 28), 3)
    expect(d.map((x) => x.num)).toEqual(['29', '30', '1'])
    expect(d[0].name).toBe('الأحد')
    expect(toISODate(d[2].date)).toBe('2026-12-01')
  })
})
