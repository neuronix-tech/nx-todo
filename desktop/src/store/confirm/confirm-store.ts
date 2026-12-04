import type { ReactNode } from "react"
import { create } from "zustand"

export interface Consequence {
  id: string
  icon: ReactNode
  title?: string
  text: string
}

export interface Confirmation {
  title: string
  description: string
  consequences?: Consequence[]
  confirmLabel: string
  variant?: "default" | "destructive"
  onConfirm: () => void
}

interface ConfirmState {
  confirmation: Confirmation | null
  confirm: (confirmation: Confirmation) => void
  close: () => void
}

export const useConfirmStore = create<ConfirmState>((set) => ({
  confirmation: null,
  confirm: (confirmation) => set({ confirmation }),
  close: () => set({ confirmation: null }),
}))
