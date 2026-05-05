import { useState } from 'react'
import { Zap, Sparkles, TrendingUp, Shield, Wallet, ArrowRightLeft, Clock, CheckCircle2 } from 'lucide-react'
import { usePiStore } from '../stores/piStore'

const RATE_ZKWACHA = 175
const SWAP_FEE_PERCENT = 0.3

export default function Swap() {
  const { user, isAuthenticated, authenticate, createPayment, completePayment } = usePiStore()
  const [piAmount, setPiAmount] = useState('')
  const [isSwapping, setIsSwapping] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  const [lastSwap, setLastSwap] = useState<{ pi: string; zk: string } | null>(null)
  const [activeInput, setActiveInput] = useState<'pi' | null>(null)

  const numericAmount = piAmount ? parseFloat(piAmount) : 0
  const feeAmount = numericAmount * (SWAP_FEE_PERCENT / 100)
  const zkwachaAmount = (numericAmount - feeAmount) * RATE_ZKWACHA
  const zkwachaDisplay = zkwachaAmount > 0 ? zkwachaAmount.toFixed(2) : '0.00'

  const handleSwap = async () => {
    if (!isAuthenticated) { await authenticate(); return }
    if (!piAmount || numericAmount <= 0) return
    setIsSwapping(true)
    try {
      const payment = await createPayment(numericAmount, `Swap ${numericAmount} Pi → ${zkwachaDisplay} ZK`)
      await completePayment(payment.identifier, `swap_${Date.now()}`)
      setLastSwap({ pi: piAmount, zk: zkwachaDisplay })
      setPiAmount('')
      setShowSuccess(true)
      setTimeout(() => setShowSuccess(false), 4000)
    } catch (error) {
      alert('Transaction failed. Please try again.')
    } finally {
      setIsSwapping(false)
    }
  }

  const quickAmounts = [0.5, 1, 5, 10, 50]

  return (
    <div className="min-h-screen max-w-md mx-auto px-5 pt-6 pb-8 relative">
      {showSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md">
          <div className="bg-zinc-900 rounded-3xl p-8 mx-4 border border-green-500/20 shadow-2xl">
            <div className="w-16 h-16 bg-gradient-to-br from-green-400 to-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-5 animate-success-pulse">
              <CheckCircle2 className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-xl font-bold text-white text-center mb-2">Swap Complete</h2>
            <div className="bg-zinc-950 rounded-xl p-4 mb-5">
              <div className="flex justify-between py-2 border-b border-zinc-800"><span className="text-zinc-400">Sent</span><span className="text-white font-mono">{lastSwap?.pi} π</span></div>
              <div className="flex justify-between py-2"><span className="text-zinc-400">Received</span><span className="text-green-400 font-mono">{lastSwap?.zk} ZK</span></div>
            </div>
            <button onClick={() => setShowSuccess(false)} className="w-full bg-zinc-800 hover:bg-zinc-700 text-white font-semibold py-3 rounded-xl">Done</button>
          </div>
        </div>
      )}

      <header className="flex items-center justify-between mb-8 animate-slide-up">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-yellow-400 to-amber-600 rounded-xl flex items-center justify-center shadow-lg shadow-yellow-400/20 animate-float-slow">
            <Zap className="w-5 h-5 text-black" />
          </div>
          <div><h1 className="text-lg font-bold text-white">Z-Kwacha</h1><p className="text-xs text-zinc-500">Pay</p></div>
        </div>
        <div className="flex items-center gap-2 bg-zinc-900 rounded-full px-3 py-1.5 border border-zinc-800">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse-soft"></div>
          <span className="text-xs text-zinc-400">Protocol 23</span>
        </div>
      </header>

      <div className="bg-zinc-900 rounded-2xl p-4 mb-5 border border-zinc-800 animate-slide-up stagger-1">
        <div className="flex justify-between"><div className="flex items-center gap-2"><TrendingUp className="w-4 h-4 text-green-400" /><span className="text-xs text-zinc-500">Rate</span></div><span className="text-xs text-zinc-600">Updated now</span></div>
        <div className="flex items-baseline gap-2 mt-2"><span className="text-2xl font-bold font-mono">1</span><span className="text-yellow-400 font-bold">π</span><span className="text-zinc-600">=</span><span className="text-2xl font-bold font-mono">{RATE_ZKWACHA}</span><span className="text-green-400 font-bold">ZK</span></div>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-5 animate-slide-up stagger-2">
        <div className="bg-zinc-900 rounded-xl p-3 border border-zinc-800 text-center"><Shield className="w-4 h-4 text-yellow-400 mx-auto mb-1" /><p className="text-[10px] text-zinc-500">FEE</p><p className="text-white font-bold text-sm">{SWAP_FEE_PERCENT}%</p></div>
        <div className="bg-zinc-900 rounded-xl p-3 border border-zinc-800 text-center"><Clock className="w-4 h-4 text-blue-400 mx-auto mb-1" /><p className="text-[10px] text-zinc-500">SPEED</p><p className="text-white font-bold text-sm">~3s</p></div>
        <div className="bg-zinc-900 rounded-xl p-3 border border-zinc-800 text-center"><Wallet className="w-4 h-4 text-green-400 mx-auto mb-1" /><p className="text-[10px] text-zinc-500">BEST</p><p className="text-white font-bold text-sm">ZMW {RATE_ZKWACHA}</p></div>
      </div>

      <div className="bg-zinc-900 rounded-3xl border border-zinc-800 shadow-2xl overflow-hidden animate-slide-up stagger-3">
        <div className="p-5 pb-3">
          <div className="flex justify-between mb-3"><span className="text-sm text-zinc-500">You Pay</span><span className="text-xs text-zinc-600">{user ? 'Wallet' : 'Connect'}</span></div>
          <div className={`bg-zinc-950 rounded-2xl p-4 border transition-all ${activeInput === 'pi' ? 'border-yellow-400/40' : 'border-zinc-800'}`}>
            <div className="flex items-center gap-3">
              <input type="number" value={piAmount} onChange={(e) => setPiAmount(e.target.value)} onFocus={() => setActiveInput('pi')} onBlur={() => setActiveInput(null)} placeholder="0.00" className="bg-transparent text-3xl font-bold w-full outline-none text-white placeholder:text-zinc-700 font-mono" />
              <div className="flex items-center gap-2 bg-yellow-400/10 rounded-xl px-3 py-2"><div className="w-5 h-5 bg-yellow-400 rounded-full flex items-center justify-center"><span className="text-black font-bold text-[10px]">π</span></div><span className="text-yellow-400 font-bold text-sm">Pi</span></div>
            </div>
            <div className="flex gap-1.5 mt-3">
              {quickAmounts.map((amt) => (<button key={amt} onClick={() => setPiAmount(amt.toString())} className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all ${piAmount === amt.toString() ? 'bg-yellow-400 text-black' : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'}`}>{amt}</button>))}
            </div>
          </div>
        </div>

        <div className="flex justify-center -my-2 z-10"><div className="bg-zinc-800 rounded-full p-2.5 border-4 border-zinc-900 shadow-md animate-float-slow"><ArrowRightLeft className="w-4 h-4 text-yellow-400" /></div></div>

        <div className="p-5 pt-3">
          <span className="text-sm text-zinc-500 mb-3 block">You Receive</span>
          <div className="bg-zinc-950 rounded-2xl p-4 border border-zinc-800">
            <div className="flex items-center gap-3"><span className="text-3xl font-bold font-mono">{zkwachaDisplay}</span><div className="flex items-center gap-2 bg-green-400/10 rounded-xl px-3 py-2 ml-auto"><div className="w-5 h-5 bg-green-400 rounded-full flex items-center justify-center"><span className="text-black font-bold text-[10px]">ZK</span></div><span className="text-green-400 font-bold text-sm">zKwacha</span></div></div>
            <div className="flex justify-between mt-3 pt-3 border-t border-zinc-800"><span className="text-xs text-zinc-600">≈ ZMW {zkwachaDisplay}</span><span className="text-xs text-zinc-600">Fee: {feeAmount.toFixed(4)} π</span></div>
          </div>
        </div>

        <div className="px-5 pb-5">
          <button onClick={handleSwap} disabled={!piAmount || numericAmount <= 0 || isSwapping} className="w-full bg-gradient-to-r from-yellow-400 via-amber-500 to-yellow-400 bg-[length:200%_100%] animate-gradient-flow text-black font-bold py-4 rounded-2xl text-base transition-all active:scale-[0.98] disabled:opacity-30 shadow-lg shadow-yellow-400/20">
            <span className="flex items-center justify-center gap-2">
              {!user ? <><Wallet className="w-5 h-5" />Connect Pi Wallet</> : isSwapping ? <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" /> : <><Sparkles className="w-5 h-5" />Swap Now</>}
            </span>
          </button>
        </div>
      </div>

      <div className="mt-5 text-center animate-slide-up stagger-5">
        <div className="inline-flex items-center gap-2 bg-zinc-900 rounded-full px-4 py-2 border border-zinc-800"><Shield className="w-3 h-3 text-zinc-600" /><span className="text-[10px] text-zinc-600">SECURED BY PI NETWORK • PROTOCOL 23</span></div>
      </div>
    </div>
  )
}