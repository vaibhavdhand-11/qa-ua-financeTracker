export type Category = {
  id: string
  name: string
  color: string
  icon: string
  createdAt: string
}

export type Expense = {
  id: string
  amount: number
  categoryId: string
  date: string
  note: string
  attachmentName: string
  attachmentData: string
  createdAt: string
}

export type Settings = {
  id: string
  currency: string
}

export type ExpenseInput = {
  amount: number
  categoryId: string
  date: string
  note: string
  attachmentName: string
  attachmentData: string
}

export type CategoryInput = {
  name: string
  color: string
  icon: string
}
