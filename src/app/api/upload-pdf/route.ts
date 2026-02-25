import { createServerClient } from '@/lib/supabase/server'
import { processNoteEmbeddings } from '@/features/notes/server/embeddings'
import { PDFParse } from 'pdf-parse'
import type { Note } from '@/features/notes/types'

const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB
const MAX_CONTENT_LENGTH = 100000 // DB constraint
const ALLOWED_MIME_TYPES = ['application/pdf']

export async function POST(req: Request) {
  try {
    const supabase = await createServerClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return Response.json({ error: 'No autorizado' }, { status: 401 })
    }

    const formData = await req.formData()
    const file = formData.get('file') as File | null
    const customTitle = formData.get('title') as string | null

    if (!file) {
      return Response.json({ error: 'No se proporcionó un archivo' }, { status: 400 })
    }

    // Validate mime type
    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      return Response.json(
        { error: 'Tipo de archivo no válido. Solo se permiten archivos PDF.' },
        { status: 400 }
      )
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return Response.json(
        { error: 'El archivo excede el tamaño máximo de 10MB.' },
        { status: 400 }
      )
    }

    // Read file buffer and extract text using pdf-parse v2 class API
    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    let extractedText: string
    let numPages: number
    let pdfTitle: string | undefined

    const parser = new PDFParse({ data: buffer })

    try {
      const textResult = await parser.getText()
      extractedText = textResult.text?.trim() ?? ''
      numPages = textResult.total
    } catch {
      await parser.destroy()
      return Response.json(
        { error: 'No se pudo leer el PDF. Asegúrate de que no esté dañado o protegido con contraseña.' },
        { status: 422 }
      )
    }

    // Try to get metadata for title fallback
    try {
      const infoResult = await parser.getInfo()
      pdfTitle = infoResult.info?.Title as string | undefined
    } catch {
      // Metadata extraction is optional
    }

    await parser.destroy()

    if (!extractedText || extractedText.length === 0) {
      return Response.json(
        { error: 'El PDF no contiene texto extraíble. Puede ser un PDF escaneado (imagen).' },
        { status: 422 }
      )
    }

    // Truncate if exceeding DB limit
    const content = extractedText.length > MAX_CONTENT_LENGTH
      ? extractedText.slice(0, MAX_CONTENT_LENGTH)
      : extractedText

    // Derive title: custom title > PDF metadata title > filename without extension
    const fileName = file.name.replace(/\.pdf$/i, '')
    const title = customTitle?.trim() || pdfTitle || fileName
    const safeTitle = title.slice(0, 255)

    // Calculate stats (for response metadata only — DB trigger handles storage)
    const wordCount = content.split(/\s+/).filter(Boolean).length
    const charCount = content.length

    // Insert into database (word_count/char_count are handled by DB trigger if columns exist)
    const { data, error } = await supabase
      .from('documents')
      .insert({
        user_id: user.id,
        title: safeTitle,
        content,
      })
      .select()
      .single()

    if (error) {
      console.error('Supabase insert error:', error)
      return Response.json({ error: error.message }, { status: 500 })
    }

    // Process embeddings en background (fire-and-forget)
    processNoteEmbeddings(data.id, content).catch((embeddingError) => {
      console.error('Error processing PDF embeddings:', embeddingError)
    })

    const truncated = extractedText.length > MAX_CONTENT_LENGTH

    return Response.json({
      data: data as Note,
      metadata: {
        pages: numPages,
        originalLength: extractedText.length,
        truncated,
        wordCount,
        charCount,
      },
    })
  } catch (error) {
    console.error('PDF Upload Error:', error)
    const message = error instanceof Error ? error.message : 'Error interno del servidor'
    return Response.json({ error: message }, { status: 500 })
  }
}
