import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { AppStateProvider } from './context/AppState'
import { TabBar } from './components/Chrome'
import Home from './pages/Home'
import Booking from './pages/Booking'
import Parts from './pages/Parts'
import Offers from './pages/Offers'
import Branches from './pages/Branches'
import Garage from './pages/Garage'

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
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/booking" element={<Booking />} />
        <Route path="/parts" element={<Parts />} />
        <Route path="/offers" element={<Offers />} />
        <Route path="/branches" element={<Branches />} />
        <Route path="/garage" element={<Garage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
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
