'use server'

import { createServerClient } from '@/lib/supabase/server'

export async function deleteNote(noteId: number): Promise<{ success?: boolean; error?: string }> {
  const supabase = await createServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    return { error: 'No autorizado' }
  }

  // 1. Eliminar embeddings asociados (no se borran automáticamente con soft delete)
  const { error: embeddingsError } = await supabase
    .from('document_embeddings')
    .delete()
    .eq('document_id', noteId)

  if (embeddingsError) {
    console.error('[Delete] Error deleting embeddings:', embeddingsError)
  }

  // 2. Soft delete - usar .select() para verificar que filas fueron afectadas
  const { data, error } = await supabase
    .from('documents')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', noteId)
    .eq('user_id', user.id)
    .select('id')

  if (error) {
    console.error('[Delete] Supabase error:', error)
    return { error: error.message }
  }

  if (!data || data.length === 0) {
    console.error('[Delete] 0 rows affected - possible RLS issue for note', noteId)
    return { error: 'No se pudo eliminar la nota. Verifica los permisos de la base de datos.' }
  }

  return { success: true }
}
