import { useState } from 'react'
import { Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { errorMessage } from '@/api/client'
import { createTransaction } from '@/api/transactions'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { ProductImage } from '@/components/product-image'
import { useProductsByCategory } from '@/queries/products'
import { useCategories } from '@/queries/categories'
import { getSession } from '@/lib/session'
import { useI18n } from '@/i18n'
import {
  selectCartTotal,
  selectIsSelected,
  selectOrders,
  useCartStore,
} from '@/stores/cart'
import { selectSelectedCategoryId, useCatalogStore } from '@/stores/catalog'
import type { CartItem, Product } from '@/types'

// currency formatting uses useI18n().formatMoney

function ProductCard({ product }: { product: Product }) {
  const { t, formatMoney } = useI18n()
  const selected = useCartStore(selectIsSelected(product.id))
  const toggleItem = useCartStore((state) => state.toggleItem)
  const outOfStock = product.stock <= 0

  return (
    <button
      type="button"
      disabled={outOfStock}
      onClick={() => {
        if (!outOfStock) toggleItem(product)
      }}
      aria-pressed={selected}
      aria-label={outOfStock ? t('pos.outOfStockAria',{name:product.name}) : product.name}
      className={`flex min-h-44 touch-manipulation flex-col gap-2 rounded-xl border p-3 text-left transition-colors active:bg-muted ${
        selected ? 'border-primary bg-primary/5' : 'hover:bg-muted/50'
      } ${outOfStock ? 'cursor-not-allowed opacity-60' : ''}`}
    >
      <ProductImage
        src={product.image}
        alt={product.name}
        className="aspect-[4/3] w-full rounded-lg bg-muted object-cover"
        fallbackClassName="flex aspect-[4/3] w-full items-center justify-center rounded-lg bg-muted text-sm text-muted-foreground"
      />
      <div className="flex flex-col gap-1">
        <span className="line-clamp-2 text-base font-medium">{product.name}</span>
        <span className="text-base text-muted-foreground">{formatMoney(product.price)}</span>
      </div>
      <Badge className="min-h-8 px-2.5 text-sm" variant={outOfStock ? 'destructive' : 'secondary'}>
        {outOfStock ? t('pos.outOfStock') : t('pos.inStock', { count: product.stock })}
      </Badge>
    </button>
  )
}

function CartRow({ item }: { item: CartItem }) {
  const { t, formatMoney } = useI18n()
  const setQuantity = useCartStore((state) => state.setQuantity)
  const removeItem = useCartStore((state) => state.removeItem)

  return (
    <li className="flex items-center gap-2 py-3">
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-base font-medium">{item.name}</span>
        <span className="text-base text-muted-foreground">
          {formatMoney(item.price)} x {item.orderedItem}
        </span>
      </div>
            <div className="flex items-center gap-2">
        <Button
          size="icon" 
          variant="outline"
          aria-label={t('pos.decrease',{name:item.name})}
          onClick={() => setQuantity(item.id, item.orderedItem - 1)}
        >
          <Minus />
        </Button>
                <span className="w-8 text-center text-base font-medium tabular-nums">{item.orderedItem}</span>
        <Button
          size="icon" 
          variant="outline"
          aria-label={t('pos.increase',{name:item.name})}
          disabled={item.orderedItem >= item.stock}
          onClick={() => setQuantity(item.id, Math.min(item.stock, item.orderedItem + 1))}
        >
          <Plus />
        </Button>
        <Button
          size="icon"
          variant="ghost"
          aria-label={t('pos.remove',{name:item.name})}
          onClick={() => removeItem(item.id)}
        >
          <Trash2 />
        </Button>
      </div>
    </li>
  )
}

export function PosPage() {
  const { t, formatMoney } = useI18n()
  const selectedCategoryId = useCatalogStore(selectSelectedCategoryId)
  const selectCategory = useCatalogStore((state) => state.selectCategory)
  const categories = useCategories()
  const products = useProductsByCategory(selectedCategoryId)
  const orders = useCartStore(selectOrders)
  const total = useCartStore(selectCartTotal)
  const clear = useCartStore((state) => state.clear)
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'qris' | 'debit' | 'transfer' | 'other'>('cash')
  const [cashReceived, setCashReceived] = useState('')
  const [isPaying, setIsPaying] = useState(false)
  const [payError, setPayError] = useState<string | null>(null)
  const [paySuccess, setPaySuccess] = useState<string | null>(null)

  const hasStockIssue = orders.some((it) => it.orderedItem > it.stock || it.stock <= 0)
  const cashReceivedAmount = Number.parseFloat(cashReceived)
  const hasCashReceived = cashReceived.trim() !== '' && Number.isFinite(cashReceivedAmount)
  const changeAmount = hasCashReceived ? cashReceivedAmount - total : 0
  const cashInsufficient = paymentMethod === 'cash' && hasCashReceived && cashReceivedAmount < total
  const canCheckout =
    orders.length > 0 &&
    !hasStockIssue &&
    !isPaying &&
    (paymentMethod !== 'cash' || (hasCashReceived && cashReceivedAmount >= total))

  async function handleCheckout() {
    setPayError(null)
    setPaySuccess(null)
    if (orders.length === 0) {
      const msg = t('pos.cartEmptyError')
      setPayError(msg)
      toast.error(msg)
      return
    }
    const over = orders.find((it) => it.orderedItem > it.stock || it.stock <= 0)
    if (over) {
      const msg = t('pos.notEnoughStock', { name: over.name })
      setPayError(msg)
      toast.error(msg)
      return
    }
    const session = getSession() as any
    const id_company = session?.id_company ?? session?.company?.id
    const id_user_company = session?.id_user_company ?? session?.id ?? 0
    if (!id_company) {
      const msg = t('pos.sessionIncomplete')
      setPayError(msg)
      toast.error(msg)
      return
    }
    const amount = orders.reduce((s, it) => s + it.price * it.orderedItem, 0)
    if (paymentMethod === 'cash') {
      if (!hasCashReceived || cashReceivedAmount < amount) {
        const msg = t('pos.insufficientCash')
        setPayError(msg)
        toast.error(msg)
        return
      }
    }
    const tx = {
      id_company,
      id_user_company,
      id_user_buyer: null,
      buyer_name: 'Walk-in',
      date_time: new Date().toISOString(),
      payment_method: paymentMethod,
      amount_of_charge: amount,
      items: orders.map((it) => ({ id_product: it.id, qty: it.orderedItem, price: it.price })),
    }
    const toastId = toast.loading(t('pos.paymentProcessing'))
    setIsPaying(true)
    try {
      await createTransaction(tx)
      clear()
      setCashReceived('')
      const successMsg = t('pos.paymentSuccess')
      setPaySuccess(successMsg)
      toast.success(successMsg, { id: toastId })
      void products.refetch()
    } catch (e) {
      const msg = errorMessage(e, t('pos.paymentFailed'))
      setPayError(msg)
      toast.error(msg, { id: toastId })
    } finally {
      setIsPaying(false)
    }
  }

  return (
    <main className="mx-auto grid w-full max-w-6xl gap-4 p-4 lg:grid-cols-[1fr_22rem]">
      <section className="flex flex-col gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">{t('pos.title')}</h1>

        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant={selectedCategoryId === null ? 'default' : 'outline'}
            onClick={() => selectCategory(null)}
          >
            {t('pos.all')}
          </Button>
          {categories.data?.map((category) => (
            <Button
              key={category.id_category}
              size="sm"
              variant={selectedCategoryId === category.id_category ? 'default' : 'outline'}
              onClick={() => selectCategory(category.id_category)}
            >
              {category.name}
            </Button>
          ))}
        </div>

        {products.isPending && (
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-3">
            {Array.from({ length: 8 }, (_, index) => (
              <Skeleton key={index} className="aspect-[3/4] rounded-xl" />
            ))}
          </div>
        )}

        {products.isError && (
          <Card className="flex flex-col items-start gap-2 p-4">
            <p className="text-sm">{errorMessage(products.error, t('pos.loadProductsFailed'))}</p>
            <Button size="sm" variant="outline" onClick={() => products.refetch()}>
              {t('common.tryAgain')}
            </Button>
          </Card>
        )}

        {products.isSuccess && products.data.length === 0 && (
          <p className="text-sm text-muted-foreground">{t('pos.noProducts')}</p>
        )}

        {products.isSuccess && products.data.length > 0 && (
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-3">
            {products.data.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      <aside className="flex h-fit flex-col gap-3 rounded-xl border p-4 lg:sticky lg:top-4" id="keranjang">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-base font-semibold">
            <ShoppingCart className="size-5" /> {t('pos.cart')}
          </h2>
          {orders.length > 0 && (
            <Button size="sm" variant="ghost" onClick={clear}>
              {t('pos.clear')}
            </Button>
          )}
        </div>

        {orders.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t('pos.cartEmpty')}</p>
        ) : (
          <ul className="divide-y">
            {orders.map((item) => (
              <CartRow key={item.id} item={item} />
            ))}
          </ul>
        )}

        <div className="flex items-center justify-between border-t pt-3 text-sm font-semibold">
          <span>{t('pos.total')}</span>
          <span className="tabular-nums">{formatMoney(total)}</span>
        </div>

        <div className="flex flex-col gap-2 border-t pt-3">
          <label className="text-sm font-medium" htmlFor="payment-method">{t('pos.paymentMethod')}</label>
          <select
            id="payment-method"
            className="h-10 rounded-md border bg-background px-3 text-sm"
            value={paymentMethod}
            onChange={(e) => {
              setPaymentMethod(e.target.value as any)
              setPayError(null)
            }}
            disabled={orders.length === 0 || isPaying}
          >
            <option value="cash">{t('pos.cash')}</option>
            <option value="qris">{t('pos.qris')}</option>
            <option value="debit">{t('pos.debit')}</option>
            <option value="transfer">{t('pos.transfer')}</option>
            <option value="other">{t('pos.other')}</option>
          </select>

          {paymentMethod === 'cash' && (
            <>
              <label className="text-sm font-medium" htmlFor="cash-received">{t('pos.cashReceived')}</label>
              <Input
                id="cash-received"
                type="number"
                min={0}
                inputMode="numeric"
                value={cashReceived}
                onChange={(e) => {
                  setCashReceived(e.target.value)
                  setPayError(null)
                }}
                disabled={orders.length === 0 || isPaying}
                placeholder="0"
              />
              <div className="flex items-center justify-between text-sm">
                <span>{t('pos.change')}</span>
                <span className={`tabular-nums font-medium ${cashInsufficient ? 'text-destructive' : ''}`}>
                  {hasCashReceived ? formatMoney(Math.max(0, changeAmount)) : '-'}
                </span>
              </div>
              {cashInsufficient && <p className="text-sm text-destructive">{t('pos.insufficientCash')}</p>}
            </>
          )}

          {hasStockIssue && <p className="text-sm text-destructive">{t('pos.stockIssue')}</p>}
          {payError && <p role="alert" className="text-sm text-destructive">{payError}</p>}
          {paySuccess && <p className="text-sm text-green-700">{paySuccess}</p>}
          <Button onClick={() => void handleCheckout()} disabled={!canCheckout}>
            {isPaying ? t('pos.processing') : t('pos.pay', { total: formatMoney(total) })}
          </Button>
          <p className="text-xs text-muted-foreground">{t('pos.cartClearedNote')}</p>
        </div>
      </aside>
    </main>
  )
}
