'use client'

import { useNotes } from '../hooks/useNotes'
import { NoteCard } from './NoteCard'
import { Loader2, FileText } from 'lucide-react'

export function NotesList() {
  const { data: notes, isLoading, isError } = useNotes()

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 space-y-4">
        <div className="relative">
          <div className="w-16 h-16 rounded-full border-4 border-primary/20" />
          <div className="absolute inset-0 w-16 h-16 rounded-full border-4 border-transparent border-t-primary animate-spin" />
        </div>
        <p className="text-sm text-muted-foreground font-medium">Cargando tus notas...</p>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="text-center py-16 px-6">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-destructive/10 mb-4">
          <svg className="w-8 h-8 text-destructive" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-destructive mb-2">Error al cargar las notas</h3>
        <p className="text-sm text-muted-foreground">Intenta recargar la página</p>
      </div>
    )
  }

  if (!notes || notes.length === 0) {
    return (
      <div className="text-center py-16 px-6 rounded-2xl border-2 border-dashed border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
        <div className="flex justify-center mb-6">
          <div className="relative">
            <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-purple-500/10 via-blue-500/10 to-cyan-500/10 flex items-center justify-center">
              <FileText className="h-10 w-10 text-primary" />
            </div>
            <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </div>
          </div>
        </div>
        <h3 className="text-xl font-bold mb-2 text-foreground">Tu biblioteca está vacía</h3>
        <p className="text-muted-foreground text-sm max-w-md mx-auto">
          Crea tu primera nota arriba para empezar a construir tu segundo cerebro con IA.
        </p>
      </div>
    )
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 animate-in fade-in duration-500">
      {notes.map((note, index) => (
        <div 
          key={note.id}
          className="h-full animate-in slide-in-from-bottom-4 duration-500"
          style={{ animationDelay: `${index * 50}ms` }}
        >
          <NoteCard note={note} />
        </div>
      ))}
    </div>
  )
}
