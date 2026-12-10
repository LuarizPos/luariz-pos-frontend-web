import { Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react'
import { errorMessage } from '@/api/client'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useProductsByCategory } from '@/queries/products'
import { useCategories } from '@/queries/categories'
import {
  selectCartTotal,
  selectIsSelected,
  selectOrders,
  useCartStore,
} from '@/stores/cart'
import { selectSelectedCategoryId, useCatalogStore } from '@/stores/catalog'
import type { CartItem, Product } from '@/types'

const rupiah = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
})

function ProductCard({ product }: { product: Product }) {
  const selected = useCartStore(selectIsSelected(product.id))
  const toggleItem = useCartStore((state) => state.toggleItem)

  return (
    <button
      type="button"
      onClick={() => toggleItem(product)}
      aria-pressed={selected}
      className={`flex flex-col gap-2 rounded-xl border p-3 text-left transition-colors ${
        selected ? 'border-primary bg-primary/5' : 'hover:bg-muted/50'
      }`}
    >
      {product.image ? (
        <img
          src={product.image}
          alt={product.name}
          className="h-24 w-full rounded-lg object-cover"
        />
      ) : (
        <div className="flex h-24 w-full items-center justify-center rounded-lg bg-muted text-xs text-muted-foreground">
          Tanpa gambar
        </div>
      )}
      <div className="flex flex-col gap-1">
        <span className="line-clamp-2 text-sm font-medium">{product.name}</span>
        <span className="text-sm text-muted-foreground">{rupiah.format(product.price)}</span>
      </div>
      <Badge variant={product.stock > 0 ? 'secondary' : 'destructive'}>
        Stok {product.stock}
      </Badge>
    </button>
  )
}

function CartRow({ item }: { item: CartItem }) {
  const setQuantity = useCartStore((state) => state.setQuantity)
  const removeItem = useCartStore((state) => state.removeItem)

  return (
    <li className="flex items-center gap-2 py-2">
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-sm font-medium">{item.name}</span>
        <span className="text-xs text-muted-foreground">
          {rupiah.format(item.price)} x {item.orderedItem}
        </span>
      </div>
      <div className="flex items-center gap-1">
        <Button
          size="icon-xs"
          variant="outline"
          aria-label={`Kurangi ${item.name}`}
          onClick={() => setQuantity(item.id, item.orderedItem - 1)}
        >
          <Minus />
        </Button>
        <span className="w-6 text-center text-sm tabular-nums">{item.orderedItem}</span>
        <Button
          size="icon-xs"
          variant="outline"
          aria-label={`Tambah ${item.name}`}
          onClick={() => setQuantity(item.id, item.orderedItem + 1)}
        >
          <Plus />
        </Button>
        <Button
          size="icon-xs"
          variant="ghost"
          aria-label={`Hapus ${item.name}`}
          onClick={() => removeItem(item.id)}
        >
          <Trash2 />
        </Button>
      </div>
    </li>
  )
}

export function PosPage() {
  const selectedCategoryId = useCatalogStore(selectSelectedCategoryId)
  const selectCategory = useCatalogStore((state) => state.selectCategory)
  const categories = useCategories()
  const products = useProductsByCategory(selectedCategoryId)
  const orders = useCartStore(selectOrders)
  const total = useCartStore(selectCartTotal)
  const clear = useCartStore((state) => state.clear)

  return (
    <main className="mx-auto grid min-h-screen w-full max-w-6xl gap-4 p-4 md:grid-cols-[1fr_20rem]">
      <section className="flex flex-col gap-3">
        <h1 className="text-xl font-semibold tracking-tight">LuarizPOS</h1>

        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant={selectedCategoryId === null ? 'default' : 'outline'}
            onClick={() => selectCategory(null)}
          >
            Semua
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
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {Array.from({ length: 8 }, (_, index) => (
              <Skeleton key={index} className="h-44 rounded-xl" />
            ))}
          </div>
        )}

        {products.isError && (
          <Card className="flex flex-col items-start gap-2 p-4">
            <p className="text-sm">{errorMessage(products.error, 'Gagal memuat produk.')}</p>
            <Button size="sm" variant="outline" onClick={() => products.refetch()}>
              Coba lagi
            </Button>
          </Card>
        )}

        {products.isSuccess && products.data.length === 0 && (
          <p className="text-sm text-muted-foreground">Belum ada produk pada kategori ini.</p>
        )}

        {products.isSuccess && products.data.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {products.data.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      <aside className="flex h-fit flex-col gap-3 rounded-xl border p-4 md:sticky md:top-4">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <ShoppingCart className="size-4" /> Keranjang
          </h2>
          {orders.length > 0 && (
            <Button size="xs" variant="ghost" onClick={clear}>
              Kosongkan
            </Button>
          )}
        </div>

        {orders.length === 0 ? (
          <p className="text-sm text-muted-foreground">Klik produk untuk menambah.</p>
        ) : (
          <ul className="divide-y">
            {orders.map((item) => (
              <CartRow key={item.id} item={item} />
            ))}
          </ul>
        )}

        <div className="flex items-center justify-between border-t pt-3 text-sm font-semibold">
          <span>Total</span>
          <span className="tabular-nums">{rupiah.format(total)}</span>
        </div>
      </aside>
    </main>
  )
}
