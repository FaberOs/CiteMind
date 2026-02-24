import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createNote } from '../actions/create-note'
import type { Note } from '../types'
import type { NoteInput } from '../schemas'
import { toast } from 'sonner'

export function useCreateNote() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (newNote: NoteInput) => createNote(newNote),
    // Optimistic Update
    onMutate: async (newNote) => {
      // 1. Cancelar queries salientes
      await queryClient.cancelQueries({ queryKey: ['notes'] })

      // 2. Guardar snapshot del estado anterior
      const previousNotes = queryClient.getQueryData<Note[]>(['notes'])

      // 3. Crear nota temporal
      const optimisticNote: Note = {
        id: Date.now(), // ID temporal
        user_id: 'temp-user',
        title: newNote.title,
        content: newNote.content ?? null,
        summary: null,
        word_count: 0,
        char_count: 0,
        is_processed: false,
        is_favorite: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        deleted_at: null,
      }

      // 4. Actualizar la caché manualmente
      queryClient.setQueryData<Note[]>(['notes'], (old = []) => [optimisticNote, ...old])

      return { previousNotes }
    },
    onError: (err, newNote, context) => {
      // Rollback en caso de error
      if (context?.previousNotes) {
        queryClient.setQueryData(['notes'], context.previousNotes)
      }
      toast.error('Error al crear la nota')
    },
    onSettled: () => {
      // Revalidar para asegurar consistencia
      queryClient.invalidateQueries({ queryKey: ['notes'] })
    },
  })
}
