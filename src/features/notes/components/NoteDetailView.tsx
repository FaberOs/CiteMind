'use client'

import { useState } from 'react'
import { useNote } from '../hooks/useNote'
import { useDeleteNote } from '../hooks/useDeleteNote'
import { EditNoteForm } from './EditNoteForm'
import { useRouter } from 'next/navigation'
import { formatDistanceToNow, format } from 'date-fns'
import { es } from 'date-fns/locale'
import {
  ArrowLeft,
  Calendar,
  Clock,
  Edit3,
  Trash2,
  Loader2,
  FileText,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'
import Link from 'next/link'

interface NoteDetailViewProps {
  noteId: number
}

export function NoteDetailView({ noteId }: NoteDetailViewProps) {
  const { data: note, isLoading, isError } = useNote(noteId)
  const deleteMutation = useDeleteNote()
  const router = useRouter()
  const [isEditing, setIsEditing] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  const handleDelete = () => {
    deleteMutation.mutate(noteId, {
      onSuccess: () => {
        router.push('/')
      },
    })
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
        <div className="container mx-auto p-6 max-w-4xl">
          <div className="flex flex-col items-center justify-center py-32 space-y-4">
            <div className="relative">
              <div className="w-16 h-16 rounded-full border-4 border-primary/20" />
              <div className="absolute inset-0 w-16 h-16 rounded-full border-4 border-transparent border-t-primary animate-spin" />
            </div>
            <p className="text-sm text-muted-foreground font-medium">Cargando nota...</p>
          </div>
        </div>
      </div>
    )
  }

  if (isError || !note) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
        <div className="container mx-auto p-6 max-w-4xl">
          <div className="text-center py-32 px-6">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-destructive/10 mb-6">
              <AlertCircle className="w-10 h-10 text-destructive" />
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-3">Nota no encontrada</h2>
            <p className="text-muted-foreground mb-8">La nota que buscas no existe o fue eliminada.</p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 text-white rounded-xl text-sm font-semibold shadow-lg shadow-blue-500/25 transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/40 hover:scale-[1.02]"
            >
              <ArrowLeft className="w-4 h-4" />
              Volver al inicio
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const wordCount = note.content?.split(/\s+/).filter(Boolean).length ?? 0
  const charCount = note.content?.length ?? 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <div className="container mx-auto p-6 max-w-4xl">
        {/* Header */}
        <header className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <Link
              href="/"
              className="group inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-card/80 border border-primary/10 text-sm font-medium text-muted-foreground hover:text-foreground hover:border-primary/30 transition-all duration-200"
            >
              <ArrowLeft className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-0.5" />
              Volver
            </Link>

            {!isEditing && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsEditing(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-card/80 border border-primary/10 text-sm font-medium text-muted-foreground hover:text-primary hover:border-primary/30 hover:bg-primary/5 transition-all duration-200 cursor-pointer"
                >
                  <Edit3 className="w-4 h-4" />
                  Editar
                </button>
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  disabled={deleteMutation.isPending}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-card/80 border border-destructive/20 text-sm font-medium text-muted-foreground hover:text-destructive hover:border-destructive/40 hover:bg-destructive/5 transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {deleteMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Trash2 className="w-4 h-4" />
                  )}
                  Eliminar
                </button>
              </div>
            )}
          </div>

          {/* Delete confirmation */}
          {showDeleteConfirm && (
            <div className="mb-6 p-5 rounded-2xl border-2 border-destructive/30 bg-destructive/5 animate-in slide-in-from-top-2 duration-300">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-destructive/10 flex items-center justify-center">
                  <AlertCircle className="w-5 h-5 text-destructive" />
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-foreground mb-1">¿Eliminar esta nota?</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Esta acción moverá la nota a la papelera. También se eliminarán los embeddings asociados del sistema de IA.
                  </p>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={handleDelete}
                      disabled={deleteMutation.isPending}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-destructive text-destructive-foreground text-sm font-medium hover:bg-destructive/90 transition-colors duration-200 cursor-pointer disabled:opacity-50"
                    >
                      {deleteMutation.isPending ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="w-3.5 h-3.5" />
                      )}
                      Sí, eliminar
                    </button>
                    <button
                      onClick={() => setShowDeleteConfirm(false)}
                      className="px-4 py-2 rounded-lg border border-input text-sm font-medium hover:bg-accent transition-colors duration-200 cursor-pointer"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </header>

        {/* Main content */}
        <div className="bg-card/50 backdrop-blur-sm rounded-2xl border border-primary/10 shadow-lg shadow-primary/5 overflow-hidden">
          {isEditing ? (
            <div className="p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500/10 via-blue-500/10 to-cyan-500/10 flex items-center justify-center">
                  <Edit3 className="w-5 h-5 text-primary" />
                </div>
                <h2 className="text-2xl font-bold text-foreground">Editar nota</h2>
              </div>
              <EditNoteForm
                note={note}
                onCancel={() => setIsEditing(false)}
                onSuccess={() => setIsEditing(false)}
              />
            </div>
          ) : (
            <>
              {/* Title section */}
              <div className="p-8 pb-0">
                <div className="flex items-start gap-4 mb-6">
                  <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500/10 via-blue-500/10 to-cyan-500/10 flex items-center justify-center">
                    <FileText className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h1 className="text-3xl font-bold text-foreground leading-tight tracking-tight mb-2">
                      {note.title}
                    </h1>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>
                          {format(new Date(note.created_at), "d 'de' MMMM, yyyy", { locale: es })}
                        </span>
                      </div>
                      {note.updated_at !== note.created_at && (
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5" />
                          <span>
                            Editado {formatDistanceToNow(new Date(note.updated_at), { addSuffix: true, locale: es })}
                          </span>
                        </div>
                      )}
                      {note.is_processed !== undefined && (
                        <div className="flex items-center gap-1.5">
                          {note.is_processed ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                          ) : (
                            <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                          )}
                          <span>
                            {note.is_processed ? 'Procesado por IA' : 'Pendiente de procesar'}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Stats bar */}
              <div className="mx-8 mb-6 px-5 py-3 rounded-xl bg-gradient-to-r from-purple-500/5 via-blue-500/5 to-cyan-500/5 border border-primary/10">
                <div className="flex items-center gap-6 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">Palabras:</span>
                    <span className="font-semibold text-foreground">{wordCount.toLocaleString()}</span>
                  </div>
                  <div className="w-px h-4 bg-primary/20" />
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">Caracteres:</span>
                    <span className="font-semibold text-foreground">{charCount.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="px-8 pb-8">
                {note.content ? (
                  <div className="prose prose-sm max-w-none dark:prose-invert">
                    <div className="whitespace-pre-wrap text-foreground/90 leading-relaxed text-[15px]">
                      {note.content}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12 rounded-xl border-2 border-dashed border-primary/10">
                    <FileText className="w-10 h-10 text-muted-foreground/50 mx-auto mb-3" />
                    <p className="text-muted-foreground text-sm">Esta nota no tiene contenido.</p>
                    <button
                      onClick={() => setIsEditing(true)}
                      className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Añadir contenido
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
