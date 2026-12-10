import { describe, it, expect, beforeEach } from 'vitest'
import { useCatalogStore, selectSelectedCategoryId } from '@/stores/catalog'

describe('useCatalogStore', () => {
  beforeEach(() => {
    useCatalogStore.setState({ selectedCategoryId: null })
  })

  it('should start with all categories selected', () => {
    expect(selectSelectedCategoryId(useCatalogStore.getState())).toBeNull()
  })

  it('selectCategory should store the category id', () => {
    useCatalogStore.getState().selectCategory(7)

    expect(selectSelectedCategoryId(useCatalogStore.getState())).toBe(7)
  })

  it('selectCategory with null should reset the filter', () => {
    useCatalogStore.getState().selectCategory(3)
    useCatalogStore.getState().selectCategory(null)

    expect(selectSelectedCategoryId(useCatalogStore.getState())).toBeNull()
  })
})
