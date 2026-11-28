import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { isValidCar } from '../lib/car'
import { sanitizeGarage, type GarageData, type MyCar } from '../lib/garage'
import { loadValue, save } from '../lib/storage'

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
  const [car, setCar] = useState<MyCar | null>(() => {
    const v = loadValue<unknown>(CAR_KEY, null)
    return isValidCar(v) ? v : null
  })
  const [garage, setGarage] = useState<GarageData>(() => sanitizeGarage(loadValue<unknown>(GARAGE_KEY, null)))

  useEffect(() => {
    save(CAR_KEY, car)
  }, [car])
  useEffect(() => {
    save(GARAGE_KEY, garage)
  }, [garage])

  return <Ctx.Provider value={{ car, setCar, garage, setGarage }}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components -- hook belongs with its provider
export function useApp(): AppState {
  const v = useContext(Ctx)
  if (!v) throw new Error('useApp must be used inside AppStateProvider')
  return v
}
