export interface Message {
  id: string
  title: string
  description?: string
  type: string
  timeout?: number
  action?: string
}
