import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ProductImage } from './product-image'

function placeholder() {
  const node = screen.getByRole('img', { name: 'Es Teh — no image' })
  expect(node.querySelector('svg')).toBeInTheDocument()
  return node
}

describe('ProductImage', () => {
  it('shows fallback when image fails to load', () => {
    render(
      <ProductImage
        src="http://127.0.0.1:5000/assets/images/es-teh.jpg"
        alt="Es Teh"
        className="h-10 w-10"
        fallbackClassName="fallback"
      />,
    )
    const img = screen.getByRole('img', { name: 'Es Teh' })
    fireEvent.error(img)
    expect(screen.queryByRole('img', { name: 'Es Teh' })).not.toBeInTheDocument()
    expect(placeholder()).toBeInTheDocument()
  })

  it('shows fallback immediately for URLs without a filename', () => {
    render(
      <ProductImage
        src="http://127.0.0.1:5000/assets/images/"
        alt="Es Teh"
        className="h-10 w-10"
        fallbackClassName="fallback"
      />,
    )
    expect(screen.queryByRole('img', { name: 'Es Teh' })).not.toBeInTheDocument()
    expect(placeholder()).toBeInTheDocument()
  })

  it('menampilkan gambar yang berhasil dimuat', () => {
    render(
      <ProductImage
        src="http://127.0.0.1:5000/assets/images/apel.png"
        alt="Jus Apel"
        className="h-10 w-10"
        fallbackClassName="fallback"
      />,
    )
    expect(screen.getByRole('img', { name: 'Jus Apel' })).toHaveAttribute('src', 'http://127.0.0.1:5000/assets/images/apel.png')
  })
})
