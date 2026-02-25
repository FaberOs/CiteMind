import type { NoteInput as NoteSchemaInput } from './schemas'

// Tipo directo de la base de datos (alineado con el schema de Supabase)
// Nota: summary, word_count, char_count, is_processed, is_favorite pueden
// no existir en la BD si las migraciones no se aplicaron completamente.
export interface Note {
  id: number
  user_id: string
  title: string
  content: string | null
  summary?: string | null
  word_count?: number
  char_count?: number
  is_processed?: boolean
  is_favorite?: boolean
  created_at: string
  updated_at: string
  deleted_at: string | null
}

// Re-exportar el tipo de input del schema
export type NoteInput = NoteSchemaInput
