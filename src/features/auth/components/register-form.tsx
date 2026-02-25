'use client'

import * as React from 'react'
import { useForm } from '@tanstack/react-form'
import { registerSchema, type RegisterFormData } from '../schemas/auth-schema'
import { signup } from '../actions/auth-actions'
import { toast } from 'sonner'
import Link from 'next/link'
import { Loader2 } from 'lucide-react'

export function RegisterForm() {
  const [isPending, setIsPending] = React.useState(false)
  const [successMessage, setSuccessMessage] = React.useState<string | null>(null)

  const form = useForm({
    defaultValues: {
      email: '',
      password: '',
      confirmPassword: '',
    } satisfies RegisterFormData,
    validators: {
      onBlur: registerSchema,
      onSubmit: registerSchema,
    },
    onSubmit: async ({ value }) => {
      setIsPending(true)
      setSuccessMessage(null)
      try {
        const result = await signup(value)
        if (result?.error) {
          toast.error(result.error)
        } else if (result?.success && result?.message) {
          // Caso: Email confirmation required
          setSuccessMessage(result.message)
          toast.success(result.message)
        } else {
          // Caso: Login automático (si email confirm está desactivado)
          // La redirección ocurre en el servidor, no necesitamos hacer nada aquí
        }
      } catch {
        toast.error('Ocurrió un error inesperado')
      } finally {
        setIsPending(false)
      }
    },
  })

  if (successMessage) {
    return (
      <div className="w-full max-w-md mx-auto space-y-6 p-6 bg-card rounded-lg border shadow-sm text-center">
        <div className="flex justify-center mb-4">
          <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center text-green-600 dark:bg-green-900/30 dark:text-green-400">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/></svg>
          </div>
        </div>
        <h2 className="text-xl font-semibold">¡Cuenta creada!</h2>
        <p className="text-muted-foreground">{successMessage}</p>
        <div className="pt-4">
          <Link href="/login" className="text-primary hover:underline cursor-pointer">
            Ir a Iniciar Sesión
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full max-w-md mx-auto space-y-4">
      <div className="text-center space-y-1">
        <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-purple-500 via-blue-500 to-cyan-500 bg-clip-text text-transparent">
          CiteMind
        </h1>
        <p className="text-xs text-muted-foreground/70 tracking-widest uppercase font-medium">Tu segundo cerebro con IA</p>
      </div>
    <div className="w-full space-y-8 p-8 bg-gradient-to-br from-card via-card to-primary/5 rounded-2xl border border-primary/10 shadow-2xl shadow-primary/5">
      <div className="space-y-3 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 via-blue-500 to-cyan-500 shadow-lg shadow-blue-500/20 mb-2">
          <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
        </div>
        <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent">Crear cuenta</h1>
        <p className="text-muted-foreground">Comienza a construir tu segundo cerebro con IA</p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          e.stopPropagation()
          form.handleSubmit()
        }}
        className="space-y-4"
      >
        <form.Field
          name="email"
          children={(field) => (
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium text-foreground flex items-center gap-1.5">
                Email
                <span className="w-1.5 h-1.5 rounded-full bg-red-500" title="Campo requerido" />
              </label>
              <input
                id="email"
                type="email"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                className="flex h-11 w-full rounded-xl border-2 border-input bg-background/50 px-4 py-2 text-sm placeholder:text-muted-foreground transition-all duration-200 focus-visible:outline-none focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/10 disabled:cursor-not-allowed disabled:opacity-50"
                placeholder="nombre@ejemplo.com"
              />
              {field.state.meta.errors && field.state.meta.errors.length > 0 ? (
                <p className="text-xs text-red-500 font-medium flex items-center gap-1">
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  {typeof field.state.meta.errors[0] === 'string' 
                    ? field.state.meta.errors[0] 
                    : (field.state.meta.errors[0] as any)?.message || 'Error de validación'}
                </p>
              ) : null}
            </div>
          )}
        />

        <form.Field
          name="password"
          children={(field) => (
            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium text-foreground flex items-center gap-1.5">
                Contraseña
                <span className="w-1.5 h-1.5 rounded-full bg-red-500" title="Campo requerido" />
              </label>
              <input
                id="password"
                type="password"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                className="flex h-11 w-full rounded-xl border-2 border-input bg-background/50 px-4 py-2 text-sm placeholder:text-muted-foreground transition-all duration-200 focus-visible:outline-none focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/10 disabled:cursor-not-allowed disabled:opacity-50"
                placeholder="Mínimo 6 caracteres"
              />
               {field.state.meta.errors && field.state.meta.errors.length > 0 ? (
                <p className="text-xs text-red-500 font-medium flex items-center gap-1">
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  {typeof field.state.meta.errors[0] === 'string' 
                    ? field.state.meta.errors[0] 
                    : (field.state.meta.errors[0] as any)?.message || 'Error de validación'}
                </p>
              ) : null}
            </div>
          )}
        />

        <form.Field
          name="confirmPassword"
          children={(field) => (
            <div className="space-y-2">
              <label htmlFor="confirmPassword" className="text-sm font-medium text-foreground flex items-center gap-1.5">
                Confirmar Contraseña
                <span className="w-1.5 h-1.5 rounded-full bg-red-500" title="Campo requerido" />
              </label>
              <input
                id="confirmPassword"
                type="password"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                className="flex h-11 w-full rounded-xl border-2 border-input bg-background/50 px-4 py-2 text-sm placeholder:text-muted-foreground transition-all duration-200 focus-visible:outline-none focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/10 disabled:cursor-not-allowed disabled:opacity-50"
                placeholder="Repite tu contraseña"
              />
               {field.state.meta.errors && field.state.meta.errors.length > 0 ? (
                <p className="text-xs text-red-500 font-medium flex items-center gap-1">
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  {typeof field.state.meta.errors[0] === 'string' 
                    ? field.state.meta.errors[0] 
                    : (field.state.meta.errors[0] as any)?.message || 'Error de validación'}
                </p>
              ) : null}
            </div>
          )}
        />

        <button
          type="submit"
          disabled={isPending}
          className="group relative inline-flex h-11 w-full items-center justify-center rounded-xl bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/40 hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 disabled:scale-100 cursor-pointer disabled:cursor-not-allowed"
        >
          <span className="absolute inset-0 rounded-xl bg-gradient-to-r from-purple-400 via-blue-400 to-cyan-400 opacity-0 transition-opacity duration-300 group-hover:opacity-20" />
          {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          Registrarse
        </button>
      </form>

      <div className="text-center text-sm text-muted-foreground">
        ¿Ya tienes una cuenta?{' '}
        <Link href="/login" className="underline underline-offset-4 hover:text-primary cursor-pointer">
          Inicia Sesión
        </Link>
      </div>
    </div>
    </div>
  )
}
