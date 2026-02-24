'use client'

import { useForm } from '@tanstack/react-form'
import { noteSchema, type NoteInput } from '../schemas'
import { useCreateNote } from '../hooks/useCreateNote'
import { Loader2, Plus } from 'lucide-react'
import { toast } from 'sonner'

export function CreateNoteForm() {
  const createMutation = useCreateNote()

  const form = useForm({
    defaultValues: {
      title: '',
      content: '',
    } satisfies NoteInput,
    validators: {
      onBlur: noteSchema,
      onSubmit: noteSchema,
    },
    onSubmit: async ({ value, formApi }) => {
      try {
        await createMutation.mutateAsync(value)
        formApi.reset()
        toast.success('Nota creada')
      } catch {
        // El error ya se maneja en el hook (useCreateNote onError)
      }
    },
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500/10 via-blue-500/10 to-cyan-500/10 flex items-center justify-center">
          <Plus className="w-5 h-5 text-primary" />
        </div>
        <h2 className="text-2xl font-bold text-foreground">Nueva Nota</h2>
      </div>
      
      <form
        onSubmit={(e) => {
          e.preventDefault()
          e.stopPropagation()
          form.handleSubmit()
        }}
        className="space-y-5"
      >
        <form.Field
          name="title"
          children={(field) => (
            <div className="space-y-2">
              <label htmlFor="title" className="text-sm font-medium text-foreground flex items-center gap-1.5">
                Título
                <span className="w-1.5 h-1.5 rounded-full bg-red-500" title="Campo requerido" />
              </label>
              <input
                id="title"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                className="flex h-11 w-full rounded-xl border-2 border-input bg-background/50 px-4 py-2 text-sm placeholder:text-muted-foreground transition-all duration-200 focus-visible:outline-none focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/10 disabled:cursor-not-allowed disabled:opacity-50"
                placeholder="¿Sobre qué estás pensando?"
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
          name="content"
          children={(field) => (
            <div className="space-y-2">
              <label htmlFor="content" className="text-sm font-medium text-foreground">Contenido</label>
              <textarea
                id="content"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                className="flex min-h-[120px] w-full rounded-xl border-2 border-input bg-background/50 px-4 py-3 text-sm placeholder:text-muted-foreground transition-all duration-200 focus-visible:outline-none focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/10 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
                placeholder="Escribe tus ideas, aprendizajes o cualquier cosa que quieras recordar..."
              />
            </div>
          )}
        />

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={createMutation.isPending}
            className="group relative inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 px-6 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/40 hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 cursor-pointer"
          >
            <span className="absolute inset-0 rounded-xl bg-gradient-to-r from-purple-400 via-blue-400 to-cyan-400 opacity-0 transition-opacity duration-300 group-hover:opacity-20" />
            {createMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Guardando...</span>
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                <span>Crear Nota</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
