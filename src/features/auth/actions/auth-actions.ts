'use server'

import { createServerClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { LoginFormData, RegisterFormData } from '../schemas/auth-schema'

export async function login(data: LoginFormData) {
  const supabase = await createServerClient()
  
  const { error } = await supabase.auth.signInWithPassword({
    email: data.email,
    password: data.password,
  })

  if (error) {
    return { error: error.message }
  }

  return { success: true }
}

import { headers } from 'next/headers'

export async function signup(data: RegisterFormData) {
  const supabase = await createServerClient()
  const headersList = await headers()
  const origin = headersList.get('origin') || 'http://localhost:3000'

  const { data: authData, error } = await supabase.auth.signUp({
    email: data.email,
    password: data.password,
    options: {
      emailRedirectTo: `${origin}/auth/callback`,
    },
  })

  if (error) {
    return { error: error.message }
  }

  // Si no hay sesión (session es null) y tenemos un usuario, significa que
  // Supabase está esperando confirmación por email.
  if (authData.user && !authData.session) {
    return { success: true, message: 'Por favor confirma tu email para continuar.' }
  }

  // Si hay sesión, redirigimos al dashboard
  redirect('/')
}

export async function signOut() {
  const supabase = await createServerClient()
  await supabase.auth.signOut()
  redirect('/login')
}
