import { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { errorMessage } from '@/api/client'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useCategories } from '@/queries/categories'
import { useDeleteProduct, useInsertProduct, useProducts, useUpdateProduct } from '@/queries/products'
import { hasUsableImage, ProductImage } from '@/components/product-image'
import type { Product, ProductImageInput } from '@/types'

const rupiah = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
})

const EMPTY_IMAGE: ProductImageInput = { fullEncoded: '', image_blob: '', type: '', name: '' }

// Backend menyimpan nama file dari name + type.
function imageFromFile(file: File): Promise<ProductImageInput> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'))
    reader.onload = () => {
      const fullEncoded = String(reader.result ?? '')
      const parts = file.name.split('.')
      const ext = parts.length > 1 ? (parts.pop() ?? 'png').toLowerCase() : 'png'
      const name =
        file.name
          .replace(/\.[^.]+$/, '')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '') || 'gambar'
      resolve({
        fullEncoded,
        image_blob: fullEncoded.split(',')[1] ?? '',
        type: ext,
        name,
      })
    }
    reader.readAsDataURL(file)
  })
}


interface FormValues {
  name: string
  id_category: string
  description: string
  stock: string
  price: string
}

const EMPTY_FORM: FormValues = {
  name: '',
  id_category: '',
  description: '',
  stock: '200',
  price: '',
}

export function ProductsPage() {
  const products = useProducts()
  const categories = useCategories()
  const insertProduct = useInsertProduct()
  const updateProduct = useUpdateProduct()
  const deleteProduct = useDeleteProduct()

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Product | null>(null)
  const [values, setValues] = useState<FormValues>(EMPTY_FORM)
  const [image, setImage] = useState<ProductImageInput>(EMPTY_IMAGE)
  const [formError, setFormError] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const saving = insertProduct.isPending || updateProduct.isPending
  const deleting = deleteProduct.isPending

  function categoryName(idCategory: number) {
    return categories.data?.find((category) => category.id_category === idCategory)?.name ?? '-'
  }

  function openCreate() {
    setEditing(null)
    setValues(EMPTY_FORM)
    setImage(EMPTY_IMAGE)
    setFormError(null)
    setFormOpen(true)
  }

  function openEdit(product: Product) {
    setEditing(product)
    setValues({
      name: product.name,
      id_category: String(product.id_category),
      description: product.description ?? '',
      stock: String(product.stock),
      price: String(product.price),
    })
    setImage(EMPTY_IMAGE)
    setFormError(null)
    setFormOpen(true)
  }

  async function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      setImage(await imageFromFile(file))
      setFormError(null)
    } catch {
      setFormError('Gagal membaca file gambar.')
    }
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    const input = {
      name: values.name.trim(),
      id_category: Number(values.id_category),
      description: values.description.trim(),
      image,
      stock: Number(values.stock) || 0,
      price: Number(values.price) || 0,
    }
    const options = {
      onSuccess: () => setFormOpen(false),
      onError: (error: unknown) =>
        setFormError(errorMessage(error, 'Gagal menyimpan produk. Periksa isian lalu coba lagi.')),
    }
    if (editing) {
      updateProduct.mutate({ id: editing.id, input }, options)
    } else {
      insertProduct.mutate(input, options)
    }
  }

  function handleDelete() {
    if (!deleteTarget) return
    deleteProduct.mutate(deleteTarget.id, {
      onSuccess: () => setDeleteTarget(null),
      onError: (error: unknown) =>
        setDeleteError(errorMessage(error, 'Gagal menghapus produk.')),
    })
  }

  const selectClass =
    'h-12 w-full touch-manipulation rounded-lg border border-input bg-transparent px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50'

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-4 p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Manajemen Produk</h1>
          <p className="text-base text-muted-foreground">Tambah, ubah, dan hapus produk kasir.</p>
        </div>
        <Button type="button" onClick={openCreate}>
          <Plus /> Tambah Produk
        </Button>
      </div>

      {products.isPending && <p className="text-sm text-muted-foreground">Memuat produk…</p>}

      {products.isError && (
        <Card className="flex flex-col items-start gap-2 p-4">
          <p className="text-sm">{errorMessage(products.error, 'Gagal memuat produk.')}</p>
          <Button variant="outline" onClick={() => products.refetch()}>
            Coba lagi
          </Button>
        </Card>
      )}

      {products.isSuccess && products.data.length === 0 && (
        <p className="text-sm text-muted-foreground">Belum ada produk. Klik Tambah Produk untuk membuat.</p>
      )}

      {products.isSuccess && products.data.length > 0 && (
        <div className="overflow-x-auto rounded-xl border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Gambar</TableHead>
                <TableHead>Nama</TableHead>
                <TableHead>Kategori</TableHead>
                <TableHead>Stok</TableHead>
                <TableHead>Harga</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.data.map((product) => (
                <TableRow key={product.id}>
                  <TableCell>
                    <ProductImage
                      src={product.image}
                      alt={product.name}
                      className="size-14 rounded-lg object-cover"
                      fallbackClassName="flex size-14 items-center justify-center rounded-lg bg-muted px-1 text-center text-xs text-muted-foreground"
                    />
                  </TableCell>
                  <TableCell>
                    <p className="font-medium">{product.name}</p>
                    {product.description && (
                      <p className="max-w-56 truncate text-sm text-muted-foreground">{product.description}</p>
                    )}
                  </TableCell>
                  <TableCell>{categoryName(product.id_category)}</TableCell>
                  <TableCell className="tabular-nums">{product.stock}</TableCell>
                  <TableCell className="tabular-nums">{rupiah.format(product.price)}</TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        aria-label={`Ubah ${product.name}`}
                        onClick={() => openEdit(product)}
                      >
                        <Pencil /> Ubah
                      </Button>
                      <Button
                        type="button"
                        variant="destructive"
                        aria-label={`Hapus ${product.name}`}
                        onClick={() => {
                          setDeleteTarget(product)
                          setDeleteError(null)
                        }}
                      >
                        <Trash2 /> Hapus
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open)
          if (!open) setFormError(null)
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <DialogHeader>
              <DialogTitle>{editing ? 'Ubah Produk' : 'Tambah Produk'}</DialogTitle>
              <DialogDescription>
                {editing
                  ? 'Gambar lama tetap dipakai bila kamu tidak memilih gambar baru.'
                  : 'Gambar boleh kosong. Kamu bisa menambahnya nanti lewat Ubah.'}
              </DialogDescription>
            </DialogHeader>

            <div className="flex flex-col gap-2">
              <Label htmlFor="nama-produk">Nama Produk</Label>
              <Input
                id="nama-produk"
                required
                value={values.name}
                onChange={(event) => setValues({ ...values, name: event.target.value })}
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="kategori">Kategori</Label>
              <select
                id="kategori"
                className={selectClass}
                required
                value={values.id_category}
                onChange={(event) => setValues({ ...values, id_category: event.target.value })}
              >
                <option value="" disabled>
                  Pilih kategori
                </option>
                {categories.data?.map((category) => (
                  <option key={category.id_category} value={category.id_category}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="deskripsi">Deskripsi</Label>
              <textarea
                id="deskripsi"
                rows={3}
                className="w-full touch-manipulation rounded-lg border border-input bg-transparent px-3 py-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                value={values.description}
                onChange={(event) => setValues({ ...values, description: event.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-2">
                <Label htmlFor="stok">Stok</Label>
                <Input
                  id="stok"
                  type="number"
                  min="0"
                  required
                  value={values.stock}
                  onChange={(event) => setValues({ ...values, stock: event.target.value })}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="harga">Harga (Rp)</Label>
                <Input
                  id="harga"
                  type="number"
                  min="0"
                  required
                  value={values.price}
                  onChange={(event) => setValues({ ...values, price: event.target.value })}
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="gambar">Gambar (boleh kosong)</Label>
              <Input id="gambar" type="file" accept="image/*" onChange={handleImageChange} />
              {image.fullEncoded ? (
                <img
                  src={image.fullEncoded}
                  alt="Pratinjau gambar produk"
                  className="h-24 w-24 rounded-lg object-cover"
                />
              ) : editing && hasUsableImage(editing.image) ? (
                <ProductImage
                  key={editing.id}
                  src={editing.image}
                  alt="Pratinjau gambar produk"
                  className="h-24 w-24 rounded-lg object-cover"
                  fallbackClassName="flex h-24 w-24 items-center justify-center rounded-lg bg-muted px-1 text-center text-xs text-muted-foreground"
                />
              ) : null}
              {image.fullEncoded && <p className="text-xs text-muted-foreground">{image.name}.{image.type}</p>}
            </div>

            {formError && (
              <p role="alert" className="text-sm text-destructive">
                {formError}
              </p>
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
                Batal
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? 'Menyimpan…' : 'Simpan'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) {
            setDeleteTarget(null)
            setDeleteError(null)
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Hapus Produk</DialogTitle>
            <DialogDescription>
              Produk “{deleteTarget?.name}” akan dihapus dari kasir. Tindakan ini tidak bisa dibatalkan.
            </DialogDescription>
          </DialogHeader>
          {deleteError && (
            <p role="alert" className="text-sm text-destructive">
              {deleteError}
            </p>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDeleteTarget(null)}>
              Batal
            </Button>
            <Button type="button" variant="destructive" disabled={deleting} onClick={handleDelete}>
              {deleting ? 'Menghapus…' : 'Hapus Produk'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  )
}
