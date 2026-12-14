import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { translations, type Lang, type TranslationKey } from './translations'

const LANG_KEY = 'luariz-lang'
const CURRENCY_KEY = 'luariz-currency'

export const CURRENCIES = [
  { code: 'IDR', name: 'Indonesian Rupiah', symbol: 'Rp' },
  { code: 'USD', name: 'US Dollar', symbol: '$' },
  { code: 'EUR', name: 'Euro', symbol: '€' },
  { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$' },
  { code: 'MYR', name: 'Malaysian Ringgit', symbol: 'RM' },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
  { code: 'GBP', name: 'British Pound', symbol: '£' },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
] as const

export type CurrencyCode = (typeof CURRENCIES)[number]['code']

function detectLang(): Lang {
  const saved = localStorage.getItem(LANG_KEY)
  if (saved === 'en' || saved === 'id') return saved
  const nav = (navigator.language || '').toLowerCase()
  return nav.startsWith('id') ? 'id' : 'en'
}

function detectCurrency(): CurrencyCode {
  const saved = localStorage.getItem(CURRENCY_KEY)
  if (saved && CURRENCIES.some((c) => c.code === saved)) return saved as CurrencyCode
  return 'IDR'
}

type I18nContextValue = {
  lang: Lang
  setLang: (lang: Lang) => void
  currency: CurrencyCode
  setCurrency: (currency: CurrencyCode) => void
  formatMoney: (value: number) => string
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string
}

const I18nContext = createContext<I18nContextValue | null>(null)

function format(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template
  return template.replace(/\{\{(\w+)\}\}/g, (_, k) => String(vars[k] ?? ''))
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(detectLang)
  const [currency, setCurrencyState] = useState<CurrencyCode>(detectCurrency)

  const setLang = (next: Lang) => {
    setLangState(next)
    localStorage.setItem(LANG_KEY, next)
  }

  const setCurrency = (next: CurrencyCode) => {
    setCurrencyState(next)
    localStorage.setItem(CURRENCY_KEY, next)
  }

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const value = useMemo<I18nContextValue>(() => ({
    lang,
    setLang,
    currency,
    setCurrency,
    formatMoney: (value: number) => {
      const locale = currency === 'IDR' ? 'id-ID' : (lang === 'id' ? 'id-ID' : 'en-US')
      return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency,
        maximumFractionDigits: currency === 'IDR' || currency === 'JPY' ? 0 : 2,
      }).format(value)
    },
    t: (key, vars) => format(translations[lang][key] ?? translations.en[key] ?? key, vars),
  }), [lang, currency])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

const defaultValue: I18nContextValue = {
  lang: 'en',
  setLang: () => {},
  currency: 'IDR',
  setCurrency: () => {},
  formatMoney: (value: number) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value),
  t: (key, vars) => format(translations.en[key] ?? key, vars),
}

export function useI18n() {
  return useContext(I18nContext) ?? defaultValue
}

export function LanguageSwitcher({ className }: { className?: string }) {
  const { lang, setLang, t } = useI18n()
  return (
    <label className={className} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
      <span className="sr-only">{t('common.language')}</span>
      <select
        aria-label={t('common.language')}
        value={lang}
        onChange={(e) => setLang(e.target.value as Lang)}
        className="h-9 rounded-md border bg-background px-2 text-sm"
      >
        <option value="en">EN</option>
        <option value="id">ID</option>
      </select>
    </label>
  )
}

export type { Lang, TranslationKey }
