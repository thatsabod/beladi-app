/**
 * All business content lives here so it can be edited without touching screens.
 *
 * Values marked `null` are NOT known yet and must be provided by Beladi
 * (prices, opening hours, Basra address, offer end dates…). The UI never
 * invents them: it shows "اتصل للتأكد" / "اسأل عن السعر" instead.
 *
 * Source for everything filled in: Beladi's public Facebook page (Nov 2026).
 */

export type Brand = 'peugeot' | 'saipa' | 'baic'

export interface CarModel {
  brand: Brand
  model: string
}

export interface Branch {
  id: string
  name: string
  address: string | null
  phone: string | null
  hours: string | null
  mapsQuery: string | null
  main?: boolean
}

export interface Service {
  id: string
  name: string
  icon: IconName
  color: string
  note: string
}

export interface Offer {
  id: string
  tag: string
  title: string
  details: string
  endsOn: string | null
  cta: { label: string; to: string }
  icon: IconName
  color: string
  highlight?: boolean
}

export type PartCategory = 'filters' | 'engine' | 'suspension' | 'electric' | 'body'

export interface Part {
  id: string
  name: string
  category: PartCategory
  /** `'all'` = fits every brand; otherwise the brands/models it fits. */
  fits: 'all' | { brand: Brand; model?: string }[]
  /** `null` = availability unknown → customer asks on WhatsApp. */
  inStock: boolean | null
  price: number | null
}

export type IconName =
  | 'home' | 'cal' | 'gear' | 'car' | 'pin' | 'tag' | 'phone' | 'fwd' | 'back' | 'check'
  | 'shield' | 'drop' | 'snow' | 'thermo' | 'search' | 'chat' | 'bell' | 'user' | 'plus'
  | 'bolt' | 'brush' | 'susp' | 'clock' | 'nav' | 'trash'

export const company = {
  name: 'بلادي',
  fullName: 'شركة بلادي (زسكو) لخدمات ما بعد البيع',
  phones: {
    maintenance: '07906138987',
    parts: '07700846331',
    inquiry: '07886904489',
    /** Beladi replied to complaints with this number (maintenance line). */
    complaints: '07906138987',
  },
  /** "العمل مضمون شهر" — stated by Beladi in their page replies. */
  warrantyDays: 30,
} as const

export const brands: { id: Brand; name: string }[] = [
  { id: 'peugeot', name: 'بيجو' },
  { id: 'saipa', name: 'سايبا' },
  { id: 'baic', name: 'بايك' },
]

/** TODO(Beladi): confirm the exact model list they service. */
export const models: Record<Brand, string[]> = {
  peugeot: ['بارس', '405', '206', '207'],
  saipa: ['سايبا 131', 'تيبا', 'ساينا', 'كوئيك'],
  baic: ['X7', 'X25', 'D20'],
}

export const branches: Branch[] = [
  {
    id: 'baghdad',
    name: 'بغداد',
    address: 'شارع مطار المثنى، تقاطع الشالجية',
    phone: company.phones.maintenance,
    hours: null,
    mapsQuery: 'شركة بلادي لصيانة السيارات، شارع مطار المثنى، الشالجية، بغداد',
    main: true,
  },
  {
    id: 'karbala',
    name: 'كربلاء',
    address: 'حي المعلمين، طريق المعارض، مجاور إعدادية الصالحات',
    phone: '07711631661',
    hours: null,
    mapsQuery: 'حي المعلمين طريق المعارض كربلاء',
  },
  {
    id: 'basra',
    name: 'البصرة',
    address: null,
    phone: null,
    hours: null,
    mapsQuery: null,
  },
]

export const services: Service[] = [
  { id: 'periodic', name: 'صيانة دورية', icon: 'gear', color: 'var(--blue)', note: 'فحص شامل للسيارة' },
  { id: 'oil', name: 'زيت + فحص', icon: 'drop', color: 'var(--orange)', note: 'فحص مجاني +20 نقطة ويا تبديل الزيت والفلتر' },
  { id: 'ac', name: 'المكيف', icon: 'snow', color: 'var(--teal)', note: 'فحص وصيانة المكيف' },
  { id: 'suspension', name: 'التعليق', icon: 'susp', color: 'var(--indigo)', note: 'فحص منظومة التعليق' },
  { id: 'body', name: 'سمكرة وصبغ', icon: 'brush', color: 'var(--red)', note: 'سمكرة وصبغ لكل الأنواع' },
  { id: 'electric', name: 'كهرباء', icon: 'bolt', color: 'var(--green)', note: 'فحص كهربائيات السيارة' },
]

/** Service id that counts as an oil change in My Garage (restarts the oil counter). */
export const OIL_SERVICE_ID = 'oil'

/** Booking time slots. TODO(Beladi): confirm working hours. */
export const timeSlots = ['9:00', '10:00', '11:00', '12:00', '1:00', '2:00', '3:00', '4:00']

/** TODO(Beladi): replace with live offers + end dates. */
export const offers: Offer[] = [
  {
    id: 'saipa-peugeot-40',
    tag: 'سايبا · بيجو',
    title: 'خصم لحد 40%',
    details: 'على الصيانة وتبديل القطع الأساسية',
    endsOn: null,
    cta: { label: 'احجز بالعرض', to: '/booking' },
    icon: 'tag',
    color: 'var(--red)',
    highlight: true,
  },
  {
    id: 'free-check',
    tag: 'مجاني',
    title: 'فحص شامل +20 نقطة',
    details: 'ويا كل تبديل زيت وفلتر',
    endsOn: null,
    cta: { label: 'احجز فحصك', to: '/booking?service=oil' },
    icon: 'shield',
    color: 'var(--green)',
  },
  {
    id: 'baic-d20',
    tag: 'بايك D20',
    title: 'عروض صيانة BAIC D20',
    details: 'اسأل عن تفاصيل العرض',
    endsOn: null,
    cta: { label: 'احجز بالعرض', to: '/booking' },
    icon: 'tag',
    color: 'var(--blue)',
  },
  {
    id: 'baic-x25-parts',
    tag: 'بايك X25',
    title: 'قطع غيار X25 صارت متوفرة',
    details: 'قطع أصلية ومضمونة',
    endsOn: null,
    cta: { label: 'شوف القطع', to: '/parts' },
    icon: 'gear',
    color: 'var(--orange)',
  },
]

export const partCategories: { id: PartCategory | 'all'; name: string }[] = [
  { id: 'all', name: 'الكل' },
  { id: 'filters', name: 'فلاتر' },
  { id: 'engine', name: 'محرك' },
  { id: 'suspension', name: 'تعليق' },
  { id: 'electric', name: 'كهرباء' },
  { id: 'body', name: 'بودي' },
]

/**
 * SAMPLE catalogue built only from part names mentioned on Beladi's page.
 * TODO(Beladi): replace with the real catalogue (name, fitment, stock, price).
 */
export const parts: Part[] = [
  { id: 'oil-filter', name: 'فلتر دهن', category: 'filters', fits: 'all', inStock: null, price: null },
  { id: 'fuel-filter', name: 'فلتر بنزين', category: 'filters', fits: 'all', inStock: null, price: null },
  { id: 'coolant-filter', name: 'فلتر تبريد', category: 'filters', fits: 'all', inStock: null, price: null },
  { id: 'peugeot-plugs', name: 'بلكات', category: 'engine', fits: [{ brand: 'peugeot' }], inStock: null, price: null },
  { id: 'fuel-pump', name: 'فيت بم', category: 'engine', fits: [{ brand: 'saipa' }], inStock: null, price: null },
  { id: 'vacuum', name: 'فاكيوم', category: 'engine', fits: [{ brand: 'saipa' }], inStock: null, price: null },
  { id: 'drive-shaft', name: 'درايم شفت', category: 'suspension', fits: [{ brand: 'peugeot', model: 'بارس' }], inStock: null, price: null },
  { id: 'balance', name: 'بلنص', category: 'suspension', fits: 'all', inStock: null, price: null },
  { id: 'half-engine', name: 'نص مكينة', category: 'engine', fits: [{ brand: 'saipa' }], inStock: null, price: null },
  { id: 'bumper', name: 'صدر', category: 'body', fits: [{ brand: 'peugeot' }], inStock: null, price: null },
  { id: 'x25-parts', name: 'قطع غيار X25', category: 'engine', fits: [{ brand: 'baic', model: 'X25' }], inStock: true, price: null },
]
