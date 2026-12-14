import { toast } from 'sonner'
import { Card } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { CURRENCIES, useI18n, type CurrencyCode, type Lang } from '@/i18n'

export function SettingsPage() {
  const { t, lang, setLang, currency, setCurrency } = useI18n()

  function handleLanguageChange(next: string) {
    const value = next as Lang
    const toastId = toast.loading(t('settings.languageChanging'))
    try {
      setLang(value)
      toast.success(t('settings.languageChanged'), { id: toastId })
    } catch {
      toast.error(t('settings.languageChangeFailed'), { id: toastId })
    }
  }

  function handleCurrencyChange(next: string) {
    const value = next as CurrencyCode
    const toastId = toast.loading(t('settings.currencyChanging'))
    try {
      setCurrency(value)
      toast.success(t('settings.currencyChanged'), { id: toastId })
    } catch {
      toast.error(t('settings.currencyChangeFailed'), { id: toastId })
    }
  }

  return (
    <main className="p-4 md:p-6 max-w-2xl space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{t('settings.title')}</h1>
        <p className="text-base text-muted-foreground">{t('settings.subtitle')}</p>
      </div>

      <Card className="p-4 space-y-4">
        <div>
          <h2 className="text-base font-medium">{t('settings.languageTitle')}</h2>
          <p className="text-sm text-muted-foreground">{t('settings.languageDesc')}</p>
        </div>
        <div className="flex flex-col gap-2 max-w-xs">
          <Label htmlFor="language-select">{t('common.language')}</Label>
          <select
            id="language-select"
            aria-label={t('common.language')}
            value={lang}
            onChange={(e) => handleLanguageChange(e.target.value)}
            className="h-10 rounded-md border bg-background px-3 text-sm"
          >
            <option value="en">English (EN)</option>
            <option value="id">Bahasa Indonesia (ID)</option>
          </select>
        </div>
      </Card>

      <Card className="p-4 space-y-4">
        <div>
          <h2 className="text-base font-medium">{t('settings.currencyTitle')}</h2>
          <p className="text-sm text-muted-foreground">{t('settings.currencyDesc')}</p>
        </div>
        <div className="flex flex-col gap-2 max-w-sm">
          <Label htmlFor="currency-select">{t('settings.currencyLabel')}</Label>
          <Select value={currency} onValueChange={handleCurrencyChange}>
            <SelectTrigger id="currency-select" aria-label={t('settings.currencyLabel')} className="w-full">
              <SelectValue placeholder={t('settings.currencyPlaceholder')} />
            </SelectTrigger>
            <SelectContent>
              {CURRENCIES.map((c) => (
                <SelectItem key={c.code} value={c.code}>
                  <span className="font-medium">{c.code}</span>
                  <span className="text-muted-foreground">— {c.name} ({c.symbol})</span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </Card>
    </main>
  )
}
