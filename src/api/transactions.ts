import { api, unwrap } from './client'
import type { ApiEnvelope, TransactionRecord } from '@/types'

export interface TransactionItemInput {
  id_product: number
  qty: number
  price: number
}

export interface InsertTransactionInput {
  id_company: number
  id_user_company: number
  id_user_buyer: number | null
  buyer_name: string
  date_time: string
  payment_method: 'cash' | 'qris' | 'debit' | 'transfer' | 'other'
  amount_of_charge: number
  items: TransactionItemInput[]
}

export async function createTransaction(input: InsertTransactionInput): Promise<unknown> {
  const { data } = await api.post<ApiEnvelope<unknown>>(
    '/v1/insert_transaction',
    { Transaction: input },
    { timeout: 15000 },
  )
  return unwrap(data)
}

export async function fetchTransactions(): Promise<TransactionRecord[]> {
  const { data } = await api.post<ApiEnvelope<TransactionRecord[] | TransactionRecord | null>>(
    '/v1/get_transaction',
    { Transaction: { show_all: true, id_transaction: 0 } },
    { timeout: 15000 },
  )
  const res = unwrap<TransactionRecord[] | TransactionRecord | null>(data)
  if (!res) return []
  return Array.isArray(res) ? res : [res]
}
