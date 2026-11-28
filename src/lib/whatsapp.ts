/** Iraqi local number (07XXXXXXXXX) → international digits (9647XXXXXXXXX). */
export function toIntl(phone: string): string {
  const digits = phone.replace(/\D/g, '')
  if (digits.startsWith('964')) return digits
  if (digits.startsWith('0')) return '964' + digits.slice(1)
  return '964' + digits
}

export function waLink(phone: string, message: string): string {
  return `https://wa.me/${toIntl(phone)}?text=${encodeURIComponent(message)}`
}

export function telLink(phone: string): string {
  return `tel:${phone.replace(/\s/g, '')}`
}

export function mapsLink(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
}

/** Short human-readable booking reference, e.g. "BL-2911-0930". */
export function bookingRef(date: Date, slot: string): string {
  const dd = String(date.getDate()).padStart(2, '0')
  const mm = String(date.getMonth() + 1).padStart(2, '0')
  const hhmm = slot.replace(':', '').padStart(4, '0')
  return `BL-${dd}${mm}-${hhmm}`
}

export interface BookingMessageInput {
  ref: string
  branch: string
  car: string
  service: string
  dayLabel: string
  slot: string
  name: string
  notes: string
}

export function bookingMessage(b: BookingMessageInput): string {
  const lines = [
    'طلب حجز موعد صيانة',
    `رقم الطلب: ${b.ref}`,
    `الفرع: ${b.branch}`,
    `السيارة: ${b.car}`,
    `الخدمة: ${b.service}`,
    `الموعد: ${b.dayLabel} - ${b.slot}`,
  ]
  if (b.name.trim()) lines.push(`الاسم: ${b.name.trim()}`)
  if (b.notes.trim()) lines.push(`ملاحظات: ${b.notes.trim()}`)
  return lines.join('\n')
}

export function partMessage(part: string, car: string | null): string {
  return car
    ? `مرحبا، أريد أستفسر عن قطعة: ${part}\nالسيارة: ${car}\nهل متوفرة وشكد سعرها؟`
    : `مرحبا، أريد أستفسر عن قطعة: ${part}\nهل متوفرة وشكد سعرها؟`
}

export function complaintMessage(car: string | null, lastService: string | null, text: string): string {
  const lines = ['شكوى بعد الصيانة']
  if (car) lines.push(`السيارة: ${car}`)
  if (lastService) lines.push(`تاريخ آخر صيانة: ${lastService}`)
  lines.push(`المشكلة: ${text.trim()}`)
  return lines.join('\n')
}
