import { GoogleGenerativeAI } from '@google/generative-ai'

const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY

if (!apiKey) {
  throw new Error('GOOGLE_GENERATIVE_AI_API_KEY is not defined in environment variables')
}

const genAI = new GoogleGenerativeAI(apiKey)

export async function generateEmbedding(text: string): Promise<number[]> {
  if (!text || typeof text !== 'string') {
    throw new Error('generateEmbedding requires a non-empty string')
  }

  // El modelo de embeddings optimizado para texto
  const model = genAI.getGenerativeModel({ model: 'text-embedding-004' })

  // Limpiar el texto para evitar problemas (ej. eliminar caracteres nulos)
  const cleanText = text.replace(/\0/g, '').trim()
  
  if (!cleanText) {
    throw new Error('generateEmbedding: text is empty after cleaning')
  }

  const result = await model.embedContent(cleanText)
  
  if (!result.embedding.values) {
    throw new Error('Failed to generate embedding: No values returned')
  }

  return result.embedding.values
}
