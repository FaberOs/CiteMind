/**
 * Embedding generation using Google Gemini API.
 * Model: gemini-embedding-001 with outputDimensionality=768
 * to match the database vector(768) column.
 */

const GOOGLE_API_KEY = process.env.GOOGLE_GENERATIVE_AI_API_KEY

if (!GOOGLE_API_KEY) {
  throw new Error('GOOGLE_GENERATIVE_AI_API_KEY is not defined in environment variables')
}

const EMBEDDING_MODEL = 'gemini-embedding-001'
const EMBEDDING_DIMENSIONS = 768
const EMBEDDING_URL = `https://generativelanguage.googleapis.com/v1beta/models/${EMBEDDING_MODEL}:embedContent?key=${GOOGLE_API_KEY}`

export async function generateEmbedding(text: string): Promise<number[]> {
  if (!text || typeof text !== 'string') {
    throw new Error('generateEmbedding requires a non-empty string')
  }

  // Limpiar el texto para evitar problemas (ej. eliminar caracteres nulos)
  const cleanText = text.replace(/\0/g, '').trim()

  if (!cleanText) {
    throw new Error('generateEmbedding: text is empty after cleaning')
  }

  const response = await fetch(EMBEDDING_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: `models/${EMBEDDING_MODEL}`,
      content: { parts: [{ text: cleanText }] },
      outputDimensionality: EMBEDDING_DIMENSIONS,
    }),
  })

  if (!response.ok) {
    const errorBody = await response.text()
    throw new Error(`Google Embedding API error (${response.status}): ${errorBody}`)
  }

  const data = await response.json()

  if (!data.embedding?.values) {
    throw new Error('Failed to generate embedding: No values returned')
  }

  return data.embedding.values as number[]
}
