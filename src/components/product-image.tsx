import { useState } from 'react'
import { useI18n } from '@/i18n'

export function hasUsableImage(image: string | null | undefined): boolean {
  const value = (image ?? '').trim()
  return Boolean(value) && !value.endsWith('/')
}

interface ProductImageProps {
  src: string | null | undefined
  alt: string
  className: string
  fallbackClassName: string
}

export function ProductImage({ src, alt, className, fallbackClassName }: ProductImageProps) {
  const { t } = useI18n()
  const [failedSrc, setFailedSrc] = useState<string | null>(null)

  if (!hasUsableImage(src) || failedSrc === src) {
    return (
      <span
        role="img"
        aria-label={alt.trim() ? `${alt} — ${t('products.noImage').toLowerCase()}` : t('products.noImage')}
        className={fallbackClassName}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 40 40"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-3/4 w-3/4"
        >
          <g transform="translate(8 8)">
            <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
            <circle cx="9" cy="9" r="2" />
            <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
          </g>
        </svg>
      </span>
    )
  }

  return <img src={src ?? ''} alt={alt} className={className} onError={() => setFailedSrc(src ?? null)} />
}
