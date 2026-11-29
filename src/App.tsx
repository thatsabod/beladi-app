import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { lazy, Suspense, useEffect, type ComponentType } from 'react'
import { AppStateProvider } from './context/AppState'
import { Skeleton, TabBar } from './components/Chrome'
import Home from './pages/Home'

/**
 * Lazy screen that survives a deploy: if an open tab still references a chunk
 * from the previous build, reload once to pick up the new one.
 */
function screen(load: () => Promise<{ default: ComponentType }>) {
  return lazy(() =>
    load().then(
      (m) => {
        sessionStorage.removeItem('beladi.chunk-reload')
        return m
      },
      (err) => {
        if (!sessionStorage.getItem('beladi.chunk-reload')) {
          sessionStorage.setItem('beladi.chunk-reload', '1')
          window.location.reload()
          return new Promise<never>(() => {})
        }
        throw err
      },
    ),
  )
}

// Home ships in the main bundle; other screens load on demand (and are precached by the service worker).
const Booking = screen(() => import('./pages/Booking'))
const Parts = screen(() => import('./pages/Parts'))
const Offers = screen(() => import('./pages/Offers'))
const Branches = screen(() => import('./pages/Branches'))
const Garage = screen(() => import('./pages/Garage'))

function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    // Braces matter: newer Chromium returns a Promise from scrollTo, which React would treat as a cleanup.
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

function Shell() {
  const { pathname } = useLocation()
  const hideTabs = pathname === '/booking'
  return (
    <div className="app">
      <ScrollTop />
      <div className="route" key={pathname}>
        <Suspense fallback={<Skeleton />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/booking" element={<Booking />} />
            <Route path="/parts" element={<Parts />} />
            <Route path="/offers" element={<Offers />} />
            <Route path="/branches" element={<Branches />} />
            <Route path="/garage" element={<Garage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </div>
      {!hideTabs && <TabBar />}
    </div>
  )
}

export default function App() {
  return (
    <AppStateProvider>
      <BrowserRouter>
        <Shell />
      </BrowserRouter>
    </AppStateProvider>
  )
}
