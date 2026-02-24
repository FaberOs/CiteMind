import type { NoteInput as NoteSchemaInput } from './schemas'

// Tipo directo de la base de datos (alineado con el schema de Supabase)
export interface Note {
  id: number
  user_id: string
  title: string
  content: string | null
  summary: string | null
  word_count: number
  char_count: number
  is_processed: boolean
  is_favorite: boolean
  created_at: string
  updated_at: string
  deleted_at: string | null
}

// Re-exportar el tipo de input del schema
export type NoteInput = NoteSchemaInput
