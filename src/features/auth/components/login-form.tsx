'use client'

import * as React from 'react'
import { useForm } from '@tanstack/react-form'
import { loginSchema, type LoginFormData } from '../schemas/auth-schema'
import { login } from '../actions/auth-actions'
import { toast } from 'sonner'
import Link from 'next/link'
import { Loader2 } from 'lucide-react'

export function LoginForm() {
  const [isPending, setIsPending] = React.useState(false)

  const form = useForm({
    defaultValues: {
      email: '',
      password: '',
    } satisfies LoginFormData,
    validators: {
      onBlur: loginSchema,
      onSubmit: loginSchema,
    },
    onSubmit: async ({ value }) => {
      setIsPending(true)
      try {
        const result = await login(value)
        if (result?.error) {
          toast.error(result.error)
        } else if (result?.success) {
          window.location.href = '/'
        }
      } catch {
        toast.error('Ocurrió un error inesperado')
      } finally {
        setIsPending(false)
      }
    },
  })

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
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
        </div>
        <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent">Bienvenido de nuevo</h1>
        <p className="text-muted-foreground">Accede a tu segundo cerebro potenciado con IA</p>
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
                    : (field.state.meta.errors[0] as any)?.message || 'Email inválido'}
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
                placeholder="Tu contraseña"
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
          Iniciar Sesión
        </button>
      </form>

      <div className="text-center text-sm text-muted-foreground">
        ¿No tienes una cuenta?{' '}
        <Link href="/register" className="underline underline-offset-4 hover:text-primary cursor-pointer">
          Regístrate
        </Link>
      </div>
    </div>
    </div>
  )
}
