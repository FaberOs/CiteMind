import { useMutation, useQueryClient } from '@tanstack/react-query'
import { deleteNote } from '../actions/delete-note'
import type { Note } from '../types'
import { toast } from 'sonner'

export function useDeleteNote() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (noteId: number) => {
      const result = await deleteNote(noteId)
      if (result.error) {
        throw new Error(result.error)
      }
      return result
    },
    onMutate: async (noteId) => {
      await queryClient.cancelQueries({ queryKey: ['notes'] })

      const previousNotes = queryClient.getQueryData<Note[]>(['notes'])

      // Eliminar visualmente la nota de inmediato
      queryClient.setQueryData<Note[]>(['notes'], (old = []) => 
        old.filter((note) => note.id !== noteId)
      )

      return { previousNotes }
    },
    onError: (err, noteId, context) => {
      if (context?.previousNotes) {
        queryClient.setQueryData(['notes'], context.previousNotes)
      }
      toast.error('Error al eliminar la nota')
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] })
    },
  })
}
