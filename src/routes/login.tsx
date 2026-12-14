import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { errorMessage } from '@/api/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { LanguageSwitcher, useI18n } from '@/i18n'
import { useLogin } from '@/queries/auth'
import { useAuthStore } from '@/stores/auth'

export function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const login = useLogin()
  const setSession = useAuthStore((s) => s.setSession)
  const navigate = useNavigate()
  const { t } = useI18n()

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    login.mutate(
      { email, password },
      {
        onSuccess: (result) => {
          if (result.code === 200 && result.session) {
            // Simpan sesi sesuai pilihan "Remember me".
            setSession(result.session, rememberMe)
            toast.success(t('login.success'))
            navigate('/dashboard', { replace: true })
          }
        },
      },
    )
  }

  // Pesan backend (Code !== 200) ditampilkan apa adanya; error jaringan lewat errorMessage.
  const error = login.isError
    ? errorMessage(login.error, t('login.failed'))
    : login.data && login.data.code !== 200
      ? login.data.shortText
      : null

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="absolute right-4 top-4">
        <LanguageSwitcher />
      </div>
      <form onSubmit={handleSubmit} className="flex w-full max-w-sm flex-col gap-4">
        <div className="text-center">
          <h1 className="text-2xl font-semibold tracking-tight">{t('login.title')}</h1>
          <p className="text-sm text-muted-foreground">{t('app.name')}</p>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="email">{t('login.email')}</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="password">{t('login.password')}</Label>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </div>

        <div className="flex items-center gap-2">
          <input
            id="remember-me"
            type="checkbox"
            className="size-4 rounded border-input accent-primary"
            checked={rememberMe}
            onChange={(event) => setRememberMe(event.target.checked)}
          />
          <Label htmlFor="remember-me" className="text-sm font-normal">{t('login.rememberMe')}</Label>
        </div>

        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}

        <Button type="submit" disabled={login.isPending}>
          {login.isPending ? t('login.submitting') : t('login.submit')}
        </Button>
      </form>
    </main>
  )
}
