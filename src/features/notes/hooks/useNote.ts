import { useQuery } from '@tanstack/react-query'
import { getNoteById } from '../server/queries'

export function useNote(noteId: number) {
  return useQuery({
    queryKey: ['note', noteId],
    queryFn: () => getNoteById(noteId),
    enabled: noteId > 0,
  })
}
