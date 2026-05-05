import { useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Swap from './pages/Swap'
import { usePiStore } from './stores/piStore'

export default function App() {
  const { initPi } = usePiStore()

  useEffect(() => {
    initPi()
  }, [])

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Swap />} />
      </Routes>
    </BrowserRouter>
  )
}