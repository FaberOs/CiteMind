import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateNote } from '../actions/update-note'
import type { Note } from '../types'
import type { NoteInput } from '../schemas'
import { toast } from 'sonner'

export function useUpdateNote() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ noteId, input }: { noteId: number; input: NoteInput }) => {
      const result = await updateNote(noteId, input)
      if (result.error) {
        throw new Error(result.error)
      }
      return result.data as Note
    },
    onMutate: async ({ noteId, input }) => {
      await queryClient.cancelQueries({ queryKey: ['notes'] })
      await queryClient.cancelQueries({ queryKey: ['note', noteId] })

      const previousNotes = queryClient.getQueryData<Note[]>(['notes'])
      const previousNote = queryClient.getQueryData<Note>(['note', noteId])

      // Optimistic update in list
      queryClient.setQueryData<Note[]>(['notes'], (old = []) =>
        old.map((note) =>
          note.id === noteId
            ? { ...note, title: input.title, content: input.content ?? null, updated_at: new Date().toISOString() }
            : note
        )
      )

      // Optimistic update for single note
      if (previousNote) {
        queryClient.setQueryData<Note>(['note', noteId], {
          ...previousNote,
          title: input.title,
          content: input.content ?? null,
          updated_at: new Date().toISOString(),
        })
      }

      return { previousNotes, previousNote }
    },
    onError: (_err, { noteId }, context) => {
      if (context?.previousNotes) {
        queryClient.setQueryData(['notes'], context.previousNotes)
      }
      if (context?.previousNote) {
        queryClient.setQueryData(['note', noteId], context.previousNote)
      }
      toast.error(_err instanceof Error ? _err.message : 'Error al actualizar la nota')
    },
    onSuccess: (updatedNote, { noteId }) => {
      // Update cache with confirmed server data
      queryClient.setQueryData<Note>(['note', noteId], updatedNote)
      queryClient.setQueryData<Note[]>(['notes'], (old = []) =>
        old.map((note) => (note.id === noteId ? updatedNote : note))
      )
      toast.success('Nota actualizada correctamente')
    },
    onSettled: (_data, _err, { noteId }) => {
      queryClient.invalidateQueries({ queryKey: ['notes'] })
      queryClient.invalidateQueries({ queryKey: ['note', noteId] })
    },
  })
}
