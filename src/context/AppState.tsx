import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { brands, type Brand } from '../data/config'
import { emptyGarage, type GarageData, type MyCar } from '../lib/garage'
import { load, loadValue, save } from '../lib/storage'

interface AppState {
  car: MyCar | null
  setCar: (car: MyCar | null) => void
  garage: GarageData
  setGarage: (g: GarageData) => void
}

const Ctx = createContext<AppState | null>(null)

const CAR_KEY = 'beladi.car.v1'
const GARAGE_KEY = 'beladi.garage.v1'

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [car, setCar] = useState<MyCar | null>(() => loadValue<MyCar | null>(CAR_KEY, null))
  const [garage, setGarage] = useState<GarageData>(() => load<GarageData>(GARAGE_KEY, emptyGarage))

  useEffect(() => save(CAR_KEY, car), [car])
  useEffect(() => save(GARAGE_KEY, garage), [garage])

  return <Ctx.Provider value={{ car, setCar, garage, setGarage }}>{children}</Ctx.Provider>
}

export function useApp(): AppState {
  const v = useContext(Ctx)
  if (!v) throw new Error('useApp must be used inside AppStateProvider')
  return v
}

export function brandName(b: Brand): string {
  return brands.find((x) => x.id === b)?.name ?? b
}

export function carLabel(car: MyCar | null): string | null {
  if (!car) return null
  return [brandName(car.brand), car.model, car.year].filter(Boolean).join(' ')
}
