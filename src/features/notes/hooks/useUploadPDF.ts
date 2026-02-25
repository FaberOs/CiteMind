import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { Note } from '../types'
import { toast } from 'sonner'

interface UploadPDFInput {
  file: File
  title?: string
}

interface UploadPDFResponse {
  data: Note
  metadata: {
    pages: number
    originalLength: number
    truncated: boolean
    wordCount: number
    charCount: number
  }
}

export function useUploadPDF() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: UploadPDFInput): Promise<UploadPDFResponse> => {
      const formData = new FormData()
      formData.append('file', input.file)
      if (input.title) {
        formData.append('title', input.title)
      }

      const response = await fetch('/api/upload-pdf', {
        method: 'POST',
        body: formData,
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Error al subir el PDF')
      }

      return result as UploadPDFResponse
    },
    onSuccess: (result) => {
      const { metadata } = result
      let message = `PDF procesado: ${metadata.pages} página${metadata.pages > 1 ? 's' : ''}, ${metadata.wordCount.toLocaleString()} palabras`
      if (metadata.truncated) {
        message += ' (texto truncado por límite de tamaño)'
      }
      toast.success(message)
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] })
    },
  })
}
