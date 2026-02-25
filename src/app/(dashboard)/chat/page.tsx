import { createServerClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { ChatWindow } from '@/features/chat/components/ChatWindow'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { signOut } from '@/features/auth/actions/auth-actions'

export default async function ChatPage() {
  const supabase = await createServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 pb-10">
      <div className="container mx-auto p-4 md:p-6 max-w-5xl h-screen flex flex-col">
        <header className="flex justify-between items-center mb-6 pb-4 border-b border-primary/10 flex-shrink-0">
          <div className="flex items-center gap-4">
            <Link 
              href="/" 
              className="p-2.5 rounded-xl hover:bg-primary/10 transition-all duration-200 hover:scale-105 cursor-pointer" 
              title="Volver a Notas"
            >
              <ArrowLeft className="w-5 h-5 text-primary" />
            </Link>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 via-blue-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-blue-500/20">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                </svg>
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent">Chat IA</h1>
                <p className="text-xs text-muted-foreground">Conversa con tu conocimiento</p>
              </div>
            </div>
          </div>
          <form action={signOut}>
            <button className="px-4 py-2 bg-destructive/10 text-destructive hover:bg-destructive/20 rounded-xl text-sm font-medium transition-all duration-200 hover:scale-105 cursor-pointer">
              Salir
            </button>
          </form>
        </header>

        <div className="flex-1 min-h-0">
          <ChatWindow />
        </div>
      </div>
    </div>
  )
}
