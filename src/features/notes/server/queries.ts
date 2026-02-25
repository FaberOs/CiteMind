'use server'

import { createServerClient } from '@/lib/supabase/server'
import type { Note } from '../types'

export async function getNotes(): Promise<Note[]> {
  const supabase = await createServerClient()
  
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  console.log('Server Action getNotes - User ID:', user?.id)
  if (authError) console.error('Auth Error:', authError)

  if (!user) throw new Error('Unauthorized')

  const { data, error } = await supabase
    .from('documents')
    .select('*')
    .eq('user_id', user.id)
    .is('deleted_at', null)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Supabase Query Error:', error)
    throw new Error(error.message)
  }

  return (data ?? []) as Note[]
}

export async function getNoteById(noteId: number): Promise<Note> {
  const supabase = await createServerClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const { data, error } = await supabase
    .from('documents')
    .select('*')
    .eq('id', noteId)
    .eq('user_id', user.id)
    .is('deleted_at', null)
    .single()

  if (error) {
    throw new Error(error.message)
  }

  return data as Note
}
