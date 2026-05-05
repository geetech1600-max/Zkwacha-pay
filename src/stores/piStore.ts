import { create } from 'zustand'
import localforage from 'localforage'

declare global {
  interface Window {
    Pi?: any
  }
}

interface PiState {
  user: any | null
  isAuthenticated: boolean
  isLoading: boolean
  piBalance: number
  authenticate: () => Promise<void>
  createPayment: (amount: number, memo: string) => Promise<any>
  completePayment: (paymentId: string, txid: string) => Promise<void>
  initPi: () => void
}

export const usePiStore = create<PiState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  piBalance: 0,

  initPi: () => {
    if (window.Pi) {
      window.Pi.init({ version: '2.0', sandbox: false })
    }
  },

  authenticate: async () => {
    set({ isLoading: true })
    try {
      if (!window.Pi) {
        throw new Error('Pi SDK not found. Open in Pi Browser.')
      }

      const scopes = ['payments', 'username', 'wallet_address']

      const auth = await window.Pi.authenticate(scopes, {
        onIncompletePaymentFound: (payment: any) => {
          localforage.setItem('pendingPayment', payment)
        }
      })

      if (auth.user) {
        set({
          user: auth.user,
          isAuthenticated: true,
          isLoading: false,
        })
      }
    } catch (error) {
      console.error('Auth failed:', error)
      set({ isLoading: false })
    }
  },

  createPayment: async (amount: number, memo: string) => {
    if (!window.Pi) throw new Error('Pi SDK not available')

    const payment = await window.Pi.createPayment({
      amount: amount,
      memo: memo,
      metadata: {
        app: 'zkwacha-pay',
        productId: 'swap-v1',
        timestamp: Date.now()
      },
    })
    return payment
  },

  completePayment: async (paymentId: string, txid: string) => {
    if (!window.Pi) throw new Error('Pi SDK not available')

    await window.Pi.createPayment({
      amount: 0,
      memo: 'complete',
      metadata: { type: 'manual_completion', paymentId, txid }
    })
  }
}))
