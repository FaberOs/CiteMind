import { createServerClient } from '@/lib/supabase/server'
import { generateEmbedding } from '@/lib/ai/google'
import { chatModel } from '@/lib/ai/chat-model'
import { streamText } from 'ai'
import { getMessageText, type MatchedDocument, type ChatMessage } from '@/features/chat/types'

export const maxDuration = 30

export async function POST(req: Request) {
  try {
    const body = await req.json() as { messages: ChatMessage[] }
    const { messages } = body
    const lastMessage = messages[messages.length - 1]

    if (!lastMessage || lastMessage.role !== 'user') {
      return new Response('No user message found', { status: 400 })
    }

    // Extraer el texto del mensaje (soporta formato legacy y nuevo)
    const userMessageText = getMessageText(lastMessage)
    
    if (!userMessageText.trim()) {
      return new Response('Empty message content', { status: 400 })
    }

    const supabase = await createServerClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return new Response('Unauthorized', { status: 401 })
    }

    // 1. Generar embedding de la pregunta
    const queryEmbedding = await generateEmbedding(userMessageText)

    // 2. Buscar documentos relevantes (RAG)
    // Nota: El orden de parámetros debe coincidir con la definición de la función SQL
    const { data: documents, error } = await supabase.rpc('match_documents', {
      query_embedding: queryEmbedding,
      match_threshold: 0.5,
      match_count: 5,
      filter_user_id: user.id
    })

    if (error) {
      console.error('Supabase Vector Search Error:', error)
      // Continuar sin contexto si falla la búsqueda vectorial
    }

    // 3. Construir el contexto
    let contextText = ''
    const matchedDocs = documents as MatchedDocument[] | null
    if (matchedDocs && matchedDocs.length > 0) {
      contextText = matchedDocs
        .map((doc) => `[Nota: ${doc.document_title}]\n${doc.content_chunk}`)
        .join('\n\n')
    } else {
      contextText = 'No se encontró información relevante en las notas del usuario.'
    }

    // 4. System Prompt
    const systemPrompt = `Eres CiteMind, un asistente personal inteligente y útil.
Tu objetivo es responder a las preguntas del usuario basándote PRINCIPALMENTE en el contexto proporcionado de sus notas.

INSTRUCCIONES:
- Usa el siguiente CONTEXTO DE NOTAS para responder.
- Si la respuesta está en las notas, cítalas implícitamente (ej: "Según tus notas sobre...").
- Si la respuesta NO está en las notas, di claramente: "No encontré información sobre eso en tus notas", y luego intenta responder con tu conocimiento general si es apropiado, pero aclarando que es conocimiento externo.
- Mantén un tono profesional, conciso y amable.
- Formato Markdown está permitido.

CONTEXTO DE NOTAS RECUPERADO:
${contextText}`

    // 5. Generar Stream
    // Convertir mensajes al formato esperado por el AI SDK
    const formattedMessages = messages.map((m) => ({
      role: m.role,
      content: getMessageText(m),
    }))

    const result = streamText({
      model: chatModel,
      messages: formattedMessages,
      system: systemPrompt,
    })

    // Usar pipeTextStreamToResponse para streaming compatible con useChat
    return result.toTextStreamResponse()

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Internal Server Error'
    console.error('Chat API Error:', error)
    return new Response(errorMessage, { status: 500 })
  }
}
