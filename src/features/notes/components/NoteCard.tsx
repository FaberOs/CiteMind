'use client'

import { Note } from '../types'
import { useDeleteNote } from '../hooks/useDeleteNote'
import { Trash2, Calendar, ExternalLink } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'
import Link from 'next/link'

interface NoteCardProps {
  note: Note
}

export function NoteCard({ note }: NoteCardProps) {
  const deleteMutation = useDeleteNote()
  const isOptimistic = note.id > 1000000000000

  return (
    <div className={`group relative p-5 rounded-2xl border-2 border-primary/10 bg-gradient-to-br from-card to-card/50 backdrop-blur-sm shadow-md transition-all duration-300 hover:shadow-xl hover:shadow-primary/10 hover:border-primary/30 hover:scale-[1.02] h-full flex flex-col ${isOptimistic ? 'opacity-70' : ''}`}>
      {/* Gradient overlay on hover */}
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-purple-500/5 via-blue-500/5 to-cyan-500/5 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      
      <div className="relative flex flex-col flex-1">
        <div className="flex justify-between items-start mb-3">
          <Link
            href={isOptimistic ? '#' : `/notes/${note.id}`}
            className="font-bold text-lg leading-tight tracking-tight line-clamp-2 text-foreground group-hover:text-primary transition-colors duration-300 hover:underline decoration-primary/30 underline-offset-2"
          >
            {note.title}
          </Link>
          <button
            onClick={() => deleteMutation.mutate(note.id)}
            disabled={deleteMutation.isPending}
            className="flex-shrink-0 ml-3 p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all duration-200 hover:scale-110 cursor-pointer disabled:cursor-not-allowed"
            aria-label="Borrar nota"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
        
        <Link href={isOptimistic ? '#' : `/notes/${note.id}`} className="block flex-1">
          <p className="text-sm text-muted-foreground line-clamp-3 mb-4 leading-relaxed min-h-[60px]">
            {note.content || "Sin contenido adicional..."}
          </p>
        </Link>

        <div className="flex items-center justify-between pt-3 border-t border-primary/10 mt-auto">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-purple-500/10 via-blue-500/10 to-cyan-500/10 flex items-center justify-center">
              <Calendar className="w-3 h-3 text-primary" />
            </div>
            <span className="font-medium">
              {isOptimistic
                ? 'Guardando...' 
                : formatDistanceToNow(new Date(note.created_at), { addSuffix: true, locale: es })}
            </span>
          </div>
          {!isOptimistic && (
            <Link
              href={`/notes/${note.id}`}
              className="inline-flex items-center gap-1 text-xs font-medium text-primary/70 hover:text-primary transition-colors duration-200"
            >
              Ver
              <ExternalLink className="w-3 h-3" />
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}
