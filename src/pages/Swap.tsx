import { useState } from 'react'
import { ArrowDown } from 'lucide-react'
import { usePiStore } from '../stores/piStore'

const RATE = 175

export default function Swap() {
  const { user, isAuthenticated, authenticate, createPayment, completePayment } = usePiStore()
  const [fromAmount, setFromAmount] = useState('')
  const [isSwapping, setIsSwapping] = useState(false)

  const toAmount = fromAmount ? (parseFloat(fromAmount) * RATE).toFixed(2) : '0'

  const handleSwap = async () => {
    if (!isAuthenticated) {
      await authenticate()
      return
    }

    if (!fromAmount || parseFloat(fromAmount) <= 0) return

    setIsSwapping(true)
    try {
      const payment = await createPayment(parseFloat(fromAmount), 'Swap Pi for ZK')
      await completePayment(payment.identifier, 'swap_tx')
      setFromAmount('')
      alert(`Swapped ${fromAmount} Pi → ${toAmount} ZK`)
    } catch (error) {
      console.error(error)
      alert('Swap failed')
    } finally {
      setIsSwapping(false)
    }
  }

  return (
    <div className="min-h-screen bg-black text-white p-4 max-w-md mx-auto pt-12">
      <h1 className="text-3xl font-bold text-center text-yellow-400 mb-2">Z-Kwacha Pay</h1>
      <p className="text-center text-zinc-500 text-sm mb-8">Zambia's Pi Bridge</p>
      
      <div className="bg-zinc-900 rounded-2xl p-5 space-y-5">
        <div>
          <label className="text-sm text-zinc-400">You Pay</label>
          <div className="flex items-center bg-zinc-800 rounded-xl p-3 mt-2">
            <input
              type="number"
              value={fromAmount}
              onChange={(e) => setFromAmount(e.target.value)}
              placeholder="0.0"
              className="bg-transparent text-2xl w-full outline-none text-white"
            />
            <span className="text-yellow-400 font-bold text-lg ml-2">π</span>
          </div>
        </div>

        <div className="flex justify-center">
          <div className="bg-zinc-800 rounded-full p-2">
            <ArrowDown className="text-yellow-400 w-5 h-5" />
          </div>
        </div>

        <div>
          <label className="text-sm text-zinc-400">You Receive</label>
          <div className="flex items-center bg-zinc-800 rounded-xl p-3 mt-2">
            <span className="text-2xl">{toAmount}</span>
            <span className="text-green-400 font-bold text-lg ml-auto">ZK</span>
          </div>
          <p className="text-xs text-zinc-500 mt-1">Rate: 1 π = {RATE} ZK</p>
        </div>

        <button
          onClick={handleSwap}
          disabled={!fromAmount || isSwapping}
          className="w-full bg-yellow-400 text-black font-bold py-4 rounded-xl text-lg active:scale-95 transition-transform disabled:opacity-50"
        >
          {!user ? 'Connect Pi Wallet' : isSwapping ? 'Processing...' : 'Swap'}
        </button>
      </div>
    </div>
  )
}