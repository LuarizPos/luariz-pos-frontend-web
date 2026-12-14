/** Bentuk envelope respons backend Flask: { API_LuarizPos: { Response, Message } } */
export interface ApiMessage {
  Code: number
  ShortText: string
}

export interface ApiEnvelope<T> {
  API_LuarizPos: {
    Response: T
    Message: ApiMessage
  }
}

/** Product shape returned by get_product endpoint */
export interface Product {
  id: number
  id_category: number
  name: string
  description: string
  /** Data URL (string) siap dipakai sebagai src <img> */
  image: string
  stock: number
  price: number
}

/** Objek gambar yang dikirim saat insert/update (bentuk form lama) */
export interface ProductImageInput {
  fullEncoded: string
  image_blob: string
  type: string
  name: string
}

export interface ProductInput {
  name: string
  id_category: number
  description: string
  image: ProductImageInput
  price: number
  stock?: number
}

export interface Category {
  id_category: number
  name: string
  total_product: number
}

/** Data session yang disimpan di sessionStorage (base64 JSON) */
export interface Session {
  role_id: number
  token: string
  email: string
  name?: string
  id_company?: number
  id_user_company?: number
  company?: { id?: number; name?: string }
}

/** Item keranjang = produk + jumlah pesanan */
export interface CartItem extends Product {
  orderedItem: number
}

/** Respons login/register: pesan ditampilkan apa adanya ke UI */
export interface AuthResult {
  code: number
  shortText: string
}

export interface TransactionRecord {
  id: number
  id_company: number
  id_user_company: number
  id_user_buyer: number | null
  buyer_name: string
  date_time: string
  amount_of_charge: number
  payment_method?: string | null
}
