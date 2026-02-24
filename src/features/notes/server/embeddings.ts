import { generateEmbedding } from '@/lib/ai/google'
import { createServerClient } from '@/lib/supabase/server'

// Utilidad simple para dividir texto en chunks por longitud
// En un caso real usaríamos 'langchain' o similar para splitting semántico
export function generateChunks(text: string, chunkSize: number = 1000): string[] {
  if (!text || text.length === 0) return []
  
  const chunks: string[] = []
  let currentChunk = ''
  
  // Dividir por oraciones para no cortar palabras (aproximación simple)
  // Reemplazamos saltos de línea múltiples por uno solo
  const sentences = text.replace(/\n+/g, '\n').split(/([.?!:\n])/)
  
  for (const sentence of sentences) {
    if ((currentChunk + sentence).length > chunkSize && currentChunk.length > 0) {
      chunks.push(currentChunk.trim())
      currentChunk = ''
    }
    currentChunk += sentence
  }
  
  if (currentChunk.trim().length > 0) {
    chunks.push(currentChunk.trim())
  }
  
  // Fallback si el texto no tenía puntuación y es muy largo
  if (chunks.length === 0 && text.length > 0) {
      // Chunking duro si no hay oraciones
      for (let i = 0; i < text.length; i += chunkSize) {
          chunks.push(text.slice(i, i + chunkSize))
      }
  }

  return chunks
}

export async function processNoteEmbeddings(noteId: number, content: string | null) {
  if (!content || content.trim().length === 0) return

  const supabase = await createServerClient()
  
  // Paso A: Borrar embeddings antiguos para evitar duplicados
  // Esto es importante si estamos editando la nota
  await supabase
    .from('document_embeddings')
    .delete()
    .eq('document_id', noteId)

  // Paso B: Dividir en chunks
  const chunks = generateChunks(content)
  console.log(`[Embeddings] Processing Note ${noteId}: ${chunks.length} chunks generated`)

  // Paso C: Generar embeddings y preparar inserts
  const embeddingsToInsert = []

  for (let i = 0; i < chunks.length; i++) {
    try {
      const chunk = chunks[i]
      const vector = await generateEmbedding(chunk)
      
      embeddingsToInsert.push({
        document_id: noteId,
        content_chunk: chunk,
        chunk_index: i,
        embedding: vector, // pgvector maneja esto automáticamente como vector
        metadata: {
            char_length: chunk.length
        }
      })
      
      // Rate limiting básico: Pausa pequeña entre llamadas si son muchas
      if (i > 0 && i % 5 === 0) {
          await new Promise(resolve => setTimeout(resolve, 500))
      }

    } catch (error) {
      console.error(`[Embeddings] Error generating vector for chunk ${i} of note ${noteId}:`, error)
      // Continuamos con el siguiente chunk
    }
  }

  // Paso D: Insertar en BD
  if (embeddingsToInsert.length > 0) {
    const { error } = await supabase
      .from('document_embeddings')
      .insert(embeddingsToInsert)

    if (error) {
      console.error('[Embeddings] Supabase Insert Error:', error)
      throw new Error(`Failed to store embeddings: ${error.message}`)
    }
    
    // Marcar documento como procesado
    await supabase
        .from('documents')
        .update({ is_processed: true })
        .eq('id', noteId)
        
    console.log(`[Embeddings] Successfully stored ${embeddingsToInsert.length} vectors for Note ${noteId}`)
  }
}
