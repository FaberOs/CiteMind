'use server'

import { createServerClient } from '@/lib/supabase/server'
import { noteSchema, type NoteInput } from '../schemas'
import type { Note } from '../types'
import { processNoteEmbeddings } from '../server/embeddings'

export async function updateNote(
  noteId: number,
  input: NoteInput
): Promise<{ data?: Note; error?: string }> {
  const result = noteSchema.safeParse(input)

  if (!result.success) {
    return { error: 'Datos inválidos' }
  }

  const supabase = await createServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'No autorizado' }
  }

  // Usar .select() para verificar que filas fueron afectadas
  const { data: updatedRows, error: updateError } = await supabase
    .from('documents')
    .update({
      title: result.data.title,
      content: result.data.content,
    })
    .eq('id', noteId)
    .eq('user_id', user.id)
    .select()

  if (updateError) {
    console.error('[Update] Supabase error:', updateError)
    return { error: updateError.message }
  }

  if (!updatedRows || updatedRows.length === 0) {
    console.error('[Update] 0 rows affected - possible RLS issue for note', noteId)
    return { error: 'No se pudo actualizar la nota. Verifica los permisos de la base de datos.' }
  }

  const data = updatedRows[0] as Note

  // Re-process embeddings en background (fire-and-forget)
  if (data.content) {
    processNoteEmbeddings(data.id, data.content).catch((embeddingError) => {
      console.error('Error re-processing embeddings on update:', embeddingError)
    })
  }

  return { data }
}
