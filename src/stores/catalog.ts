import { create } from 'zustand'

interface CatalogState {
  /** null = semua kategori */
  selectedCategoryId: number | null
  selectCategory: (id: number | null) => void
}

export const useCatalogStore = create<CatalogState>((set) => ({
  selectedCategoryId: null,
  selectCategory: (id) => set({ selectedCategoryId: id }),
}))

/** Selector: kategori yang sedang dipilih (pengganti filter Redux) */
export const selectSelectedCategoryId = (state: CatalogState): number | null =>
  state.selectedCategoryId
