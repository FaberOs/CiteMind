// Tipos para el sistema de Chat RAG

// Parte de texto de un mensaje (formato AI SDK v6+)
export interface TextPart {
  type: 'text'
  text: string
}

// Mensaje del chat - soporta formato legacy (content) y nuevo (parts)
export interface ChatMessage {
  id: string
  role: 'user' | 'assistant' | 'system'
  content?: string  // formato legacy
  parts?: TextPart[]  // formato AI SDK v6+
  createdAt?: Date
}

// Helper para extraer texto de un mensaje (soporta ambos formatos)
export function getMessageText(message: ChatMessage): string {
  // Primero intentar con parts (formato nuevo)
  if (message.parts && message.parts.length > 0) {
    return message.parts
      .filter((part): part is TextPart => part.type === 'text')
      .map(part => part.text)
      .join('')
  }
  // Fallback a content (formato legacy)
  return message.content ?? ''
}

// Tipo para los documentos retornados por match_documents RPC
export interface MatchedDocument {
  id: number
  document_id: number
  document_title: string
  content_chunk: string
  similarity: number
}

// Tipo para los parámetros de la función RPC match_documents
export interface MatchDocumentsParams {
  query_embedding: number[]
  match_threshold: number
  match_count: number
  filter_user_id: string
}

// Tipo para el request del chat
export interface ChatRequest {
  messages: ChatMessage[]
}

// Tipo para las fuentes citadas en una respuesta
export interface MessageSource {
  id: string
  documentTitle: string
  contentChunk: string
  similarity: number
}
