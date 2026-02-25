import { createServerClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { getNoteById } from '@/features/notes/server/queries'
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query'
import { NoteDetailView } from '@/features/notes/components/NoteDetailView'

interface NotePageProps {
  params: Promise<{ id: string }>
}

export default async function NotePage({ params }: NotePageProps) {
  const { id } = await params
  const noteId = parseInt(id, 10)

  if (isNaN(noteId)) {
    redirect('/')
  }

  const supabase = await createServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const queryClient = new QueryClient()

  try {
    await queryClient.prefetchQuery({
      queryKey: ['note', noteId],
      queryFn: () => getNoteById(noteId),
    })
  } catch {
    redirect('/')
  }

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <NoteDetailView noteId={noteId} />
    </HydrationBoundary>
  )
}
