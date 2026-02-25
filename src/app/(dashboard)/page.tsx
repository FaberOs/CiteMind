import { createServerClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { signOut } from '@/features/auth/actions/auth-actions'
import { CreateNoteForm } from '@/features/notes/components/CreateNoteForm'
import { PDFUploadForm } from '@/features/notes/components/PDFUploadForm'
import { NotesList } from '@/features/notes/components/NotesList'
import { getNotes } from '@/features/notes/server/queries'
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query'
import { MessageCircle } from 'lucide-react'
import Link from 'next/link'

export default async function DashboardPage() {
  const supabase = await createServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Prefetch data on server
  const queryClient = new QueryClient()
  await queryClient.prefetchQuery({
    queryKey: ['notes'],
    queryFn: getNotes,
  })

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <div className="container mx-auto p-6 max-w-6xl">
        <header className="mb-10 pb-6 border-b border-primary/10">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 via-blue-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-blue-500/20">
                  <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
                <div>
                  <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent">CiteMind</h1>
                  <p className="text-muted-foreground text-sm">Tu segundo cerebro potenciado con IA</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Link 
                href="/chat" 
                className="group relative inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 text-white rounded-xl text-sm font-semibold shadow-lg shadow-blue-500/25 transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/40 hover:scale-[1.02] cursor-pointer"
              >
                <span className="absolute inset-0 rounded-xl bg-gradient-to-r from-purple-400 via-blue-400 to-cyan-400 opacity-0 transition-opacity duration-300 group-hover:opacity-20" />
                <MessageCircle className="w-4 h-4" />
                Chat IA
              </Link>
              <div className="hidden sm:flex items-center gap-3 px-4 py-2 bg-card rounded-xl border border-primary/10 shadow-sm">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white text-xs font-bold">
                  {user.email?.charAt(0).toUpperCase()}
                </div>
                <span className="text-sm text-muted-foreground">{user.email}</span>
              </div>
              <form action={signOut}>
                <button className="px-4 py-2 bg-destructive/10 text-destructive hover:bg-destructive/20 rounded-xl text-sm font-medium transition-all duration-200 hover:scale-105 cursor-pointer">
                  Salir
                </button>
              </form>
            </div>
          </div>
        </header>
      
        <main className="space-y-8">
          <div className="grid gap-6 lg:grid-cols-2">
            <section className="bg-card/50 backdrop-blur-sm rounded-2xl border border-primary/10 p-6 shadow-lg shadow-primary/5">
              <CreateNoteForm />
            </section>

            <section className="bg-card/50 backdrop-blur-sm rounded-2xl border border-primary/10 p-6 shadow-lg shadow-primary/5">
              <PDFUploadForm />
            </section>
          </div>

          <section className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500/10 via-blue-500/10 to-cyan-500/10 flex items-center justify-center">
                <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-foreground">Tu Conocimiento</h2>
            </div>
            <HydrationBoundary state={dehydrate(queryClient)}>
              <NotesList />
            </HydrationBoundary>
          </section>
        </main>
      </div>
    </div>
  )
}