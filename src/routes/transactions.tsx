import { errorMessage } from '@/api/client'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useI18n } from '@/i18n'
import { useTransactions } from '@/queries/transactions'
import type { TransactionRecord } from '@/types'

function formatDate(value: string, lang: string) {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value
  return new Intl.DateTimeFormat(lang === 'id' ? 'id-ID' : 'en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(d)
}

function paymentLabel(method: string | null | undefined, t: (k: any) => string) {
  switch ((method || '').toLowerCase()) {
    case 'cash': return t('pos.cash')
    case 'qris': return t('pos.qris')
    case 'debit': return t('pos.debit')
    case 'transfer': return t('pos.transfer')
    case 'other': return t('pos.other')
    default: return method || '-'
  }
}

function sortNewest(items: TransactionRecord[]) {
  return [...items].sort((a, b) => {
    const ta = new Date(a.date_time).getTime() || 0
    const tb = new Date(b.date_time).getTime() || 0
    if (tb !== ta) return tb - ta
    return (b.id || 0) - (a.id || 0)
  })
}

export function TransactionsPage() {
  const { t, lang, formatMoney } = useI18n()
  const tx = useTransactions()

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-4 p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{t('transactions.title')}</h1>
          <p className="text-base text-muted-foreground">{t('transactions.subtitle')}</p>
        </div>
        <Button type="button" variant="outline" onClick={() => tx.refetch()} disabled={tx.isFetching}>
          {t('transactions.refresh')}
        </Button>
      </div>

      {tx.isPending && <p className="text-sm text-muted-foreground">{t('transactions.loading')}</p>}

      {tx.isError && (
        <Card className="flex flex-col items-start gap-2 p-4">
          <p className="text-sm">{errorMessage(tx.error, t('transactions.loadError'))}</p>
          <Button variant="outline" onClick={() => tx.refetch()}>
            {t('common.tryAgain')}
          </Button>
        </Card>
      )}

      {tx.isSuccess && tx.data.length === 0 && (
        <p className="text-sm text-muted-foreground">{t('transactions.empty')}</p>
      )}

      {tx.isSuccess && tx.data.length > 0 && (
        <div className="overflow-x-auto rounded-xl border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('transactions.date')}</TableHead>
                <TableHead>{t('transactions.buyer')}</TableHead>
                <TableHead>{t('transactions.payment')}</TableHead>
                <TableHead className="text-right">{t('transactions.total')}</TableHead>
                <TableHead className="text-right">{t('transactions.id')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortNewest(tx.data).map((item) => (
                <TableRow key={item.id}>
                  <TableCell>{formatDate(item.date_time, lang)}</TableCell>
                  <TableCell>{item.buyer_name || '-'}</TableCell>
                  <TableCell>
                    {(item.payment_method || '').toLowerCase() === 'cash' ? (
                      <Badge variant="secondary">Cash</Badge>
                    ) : (
                      <span className="text-sm">{paymentLabel(item.payment_method, t as any)}</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">{formatMoney(item.amount_of_charge || 0)}</TableCell>
                  <TableCell className="text-right text-muted-foreground">#{item.id}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </main>
  )
}
