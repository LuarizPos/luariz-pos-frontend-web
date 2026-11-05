import { Button } from '@/components/ui/button'

export function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4">
      <div className="flex flex-col items-center gap-1 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">LuarizPOS</h1>
        <p className="text-sm text-muted-foreground">
          Fondasi baru siap — halaman menyusul di Fase 3.
        </p>
      </div>
      <Button variant="outline">Tailwind + shadcn/ui siap</Button>
    </main>
  )
}
