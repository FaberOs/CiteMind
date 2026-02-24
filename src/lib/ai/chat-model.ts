import { groq } from '@ai-sdk/groq'

// Exportamos el modelo configurado para usarlo en toda la app
// Usando Groq con Llama 3.3 70B - gratuito y muy rápido
export const chatModel = groq('llama-3.3-70b-versatile')
