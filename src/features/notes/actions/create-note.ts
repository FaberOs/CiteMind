'use server'

import { createServerClient } from '@/lib/supabase/server'
import { noteSchema, type NoteInput } from '../schemas'
import { revalidatePath } from 'next/cache'
import type { Note } from '../types'

import { processNoteEmbeddings } from '../server/embeddings'

export async function createNote(input: NoteInput): Promise<{ data?: Note; error?: string }> {
  const result = noteSchema.safeParse(input)
  
  if (!result.success) {
    return { error: 'Datos inválidos' }
  }

  const supabase = await createServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    return { error: 'No autorizado' }
  }

  const { data, error } = await supabase
    .from('documents')
    .insert({
      user_id: user.id,
      title: result.data.title,
      content: result.data.content,
    })
    .select()
    .single()

  if (error) {
    return { error: error.message }
  }

  // 🚀 Proceso de Embeddings (Fire and forget, o await seguro)
  // En Vercel Serverless es mejor hacer await para asegurar que termine,
  // pero capturando errores para no fallar la UI.
  try {
    if (data.content) {
      await processNoteEmbeddings(data.id, data.content)
    }
  } catch (embeddingError) {
    // Log silencioso, no queremos romper el flujo del usuario
    console.error('Error background processing embeddings:', embeddingError)
  }

  revalidatePath('/')
  return { data }
}
