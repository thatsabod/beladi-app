import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { lazy, Suspense, useEffect } from 'react'
import { AppStateProvider } from './context/AppState'
import { TabBar } from './components/Chrome'
import Home from './pages/Home'

// Home ships in the main bundle; other screens load on demand (and are precached by the service worker).
const Booking = lazy(() => import('./pages/Booking'))
const Parts = lazy(() => import('./pages/Parts'))
const Offers = lazy(() => import('./pages/Offers'))
const Branches = lazy(() => import('./pages/Branches'))
const Garage = lazy(() => import('./pages/Garage'))

function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => window.scrollTo(0, 0), [pathname])
  return null
}

function Shell() {
  const { pathname } = useLocation()
  const hideTabs = pathname === '/booking'
  return (
    <div className="app">
      <ScrollTop />
      <div className="route" key={pathname}>
        <Suspense fallback={null}>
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
