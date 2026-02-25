'use client'

import { useUploadPDF } from '../hooks/useUploadPDF'
import { Loader2, Upload, FileText, X } from 'lucide-react'
import { useRef, useState, useCallback, type DragEvent } from 'react'

const MAX_FILE_SIZE_MB = 10
const ACCEPTED_TYPES = ['application/pdf']

export function PDFUploadForm() {
  const uploadMutation = useUploadPDF()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [customTitle, setCustomTitle] = useState('')
  const [isDragOver, setIsDragOver] = useState(false)

  const validateFile = useCallback((file: File): string | null => {
    if (!ACCEPTED_TYPES.includes(file.type)) {
      return 'Solo se permiten archivos PDF.'
    }
    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      return `El archivo excede el tamaño máximo de ${MAX_FILE_SIZE_MB}MB.`
    }
    return null
  }, [])

  const handleFileSelect = useCallback((file: File) => {
    const error = validateFile(file)
    if (error) {
      // Using alert for immediate feedback on file selection
      alert(error)
      return
    }
    setSelectedFile(file)
    // Pre-fill title from filename if no custom title set
    if (!customTitle) {
      setCustomTitle(file.name.replace(/\.pdf$/i, ''))
    }
  }, [customTitle, validateFile])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFileSelect(file)
    // Reset input so re-selecting the same file works
    e.target.value = ''
  }

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(true)
  }

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(false)
  }

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(false)

    const file = e.dataTransfer.files[0]
    if (file) handleFileSelect(file)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedFile) return

    uploadMutation.mutate(
      { file: selectedFile, title: customTitle || undefined },
      {
        onSuccess: () => {
          setSelectedFile(null)
          setCustomTitle('')
        },
      }
    )
  }

  const clearFile = () => {
    setSelectedFile(null)
    setCustomTitle('')
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500/10 via-blue-500/10 to-cyan-500/10 flex items-center justify-center">
          <Upload className="w-5 h-5 text-primary" />
        </div>
        <h2 className="text-2xl font-bold text-foreground">Subir PDF</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Drop zone / File selector */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => !selectedFile && fileInputRef.current?.click()}
          className={`relative rounded-xl border-2 border-dashed transition-all duration-200 ${
            isDragOver
              ? 'border-primary bg-primary/5 scale-[1.01]'
              : selectedFile
                ? 'border-primary/30 bg-primary/5'
                : 'border-input hover:border-primary/50 hover:bg-primary/5 cursor-pointer'
          } ${!selectedFile ? 'cursor-pointer' : ''}`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf"
            onChange={handleInputChange}
            className="hidden"
          />

          {selectedFile ? (
            <div className="flex items-center gap-4 p-5">
              <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br from-red-500/10 to-orange-500/10 flex items-center justify-center">
                <FileText className="w-6 h-6 text-red-500" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-foreground truncate">
                  {selectedFile.name}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {formatFileSize(selectedFile.size)}
                </p>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  clearFile()
                }}
                disabled={uploadMutation.isPending}
                className="flex-shrink-0 p-2 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors duration-200 disabled:opacity-50 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 px-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500/10 via-blue-500/10 to-cyan-500/10 flex items-center justify-center mb-4">
                <Upload className="w-7 h-7 text-primary" />
              </div>
              <p className="text-sm font-semibold text-foreground mb-1">
                Arrastra un PDF aquí o haz clic para seleccionar
              </p>
              <p className="text-xs text-muted-foreground">
                Máximo {MAX_FILE_SIZE_MB}MB &middot; Se extraerá el texto automáticamente
              </p>
            </div>
          )}
        </div>

        {/* Custom title field (shown when file is selected) */}
        {selectedFile && (
          <div className="space-y-2 animate-in slide-in-from-top-2 duration-300">
            <label htmlFor="pdf-title" className="text-sm font-medium text-foreground flex items-center gap-1.5">
              Título
              <span className="text-xs text-muted-foreground font-normal">(opcional)</span>
            </label>
            <input
              id="pdf-title"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              disabled={uploadMutation.isPending}
              maxLength={255}
              className="flex h-11 w-full rounded-xl border-2 border-input bg-background/50 px-4 py-2 text-sm placeholder:text-muted-foreground transition-all duration-200 focus-visible:outline-none focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/10 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="Se usará el nombre del archivo si se deja vacío"
            />
          </div>
        )}

        {/* Submit button */}
        {selectedFile && (
          <div className="flex justify-end pt-2 animate-in slide-in-from-bottom-2 duration-300">
            <button
              type="submit"
              disabled={uploadMutation.isPending}
              className="group relative inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 px-6 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/40 hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 cursor-pointer"
            >
              <span className="absolute inset-0 rounded-xl bg-gradient-to-r from-purple-400 via-blue-400 to-cyan-400 opacity-0 transition-opacity duration-300 group-hover:opacity-20" />
              {uploadMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Procesando PDF...</span>
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" />
                  <span>Subir y Procesar</span>
                </>
              )}
            </button>
          </div>
        )}
      </form>
    </div>
  )
}
