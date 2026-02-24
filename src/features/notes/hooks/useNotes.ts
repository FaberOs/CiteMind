import { useQuery } from '@tanstack/react-query'
import { getNotes } from '../server/queries'

export function useNotes() {
  return useQuery({
    queryKey: ['notes'],
    queryFn: () => getNotes(),
  })
}
